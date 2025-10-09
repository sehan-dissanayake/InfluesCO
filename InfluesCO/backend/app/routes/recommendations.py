from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from typing import List, Literal, Optional
import time

from app.config import settings
from app.database import db
from app.services.embedding_service import embedding_service


router = APIRouter(prefix="/recommendations", tags=["recommendations"])


class RecommendRequest(BaseModel):
    brand_desc: str = Field(min_length=20, max_length=3000)
    top_k: int = Field(default=12, ge=1, le=100)
    strategy: Literal["raw", "smoothed", "graph"] = Field(default=settings.default_embedding_strategy)
    min_subscribers: Optional[float] = None  # note: stored as log1p
    max_subscribers: Optional[float] = None
    min_views: Optional[float] = None
    max_views: Optional[float] = None


class ChannelItem(BaseModel):
    channel_id: str
    title: str
    description: str
    similarity: float
    subscriber_count: float
    view_count: float
    topics: Optional[List[str]] = []
    tags: Optional[List[str]] = []
    thumbnail_url: Optional[str] = None


class RecommendResponse(BaseModel):
    items: List[ChannelItem]
    meta: dict


@router.post("/influencers", response_model=RecommendResponse)
async def recommend_influencers(payload: RecommendRequest):
    if not settings.effective_postgres_dsn:
        raise HTTPException(status_code=500, detail="Postgres DSN not configured")

    start = time.time()
    # 1) Embed brand description via HF Inference API
    try:
        emb = await embedding_service.embed(payload.brand_desc)
        emb = str(emb)
        #print(emb)
    except Exception:
        raise HTTPException(status_code=502, detail="Failed to compute embedding")

    # 2) Choose embedding column
    col_map = {
        "raw": "embedding",
        "smoothed": "smoothed_embedding",
        "graph": "graph_embedding",
    }
    emb_col = col_map.get(payload.strategy, "embedding")

    # 3) Build SQL with optional filters (note: counts stored are log1p)
    where = []
    params: list = [emb, payload.top_k]
    if payload.min_subscribers is not None:
        where.append("subscriber_count >= %s")
        params.insert(-1, payload.min_subscribers)
    if payload.max_subscribers is not None:
        where.append("subscriber_count <= %s")
        params.insert(-1, payload.max_subscribers)
    if payload.min_views is not None:
        where.append("view_count >= %s")
        params.insert(-1, payload.min_views)
    if payload.max_views is not None:
        where.append("view_count <= %s")
        params.insert(-1, payload.max_views)

    where_sql = ("WHERE " + " AND ".join(where)) if where else ""

    sql = f"""
        SELECT
          channel_id,
          channel_title,
          channel_description,
          subscriber_count,
          view_count,
          {emb_col} <=> %s::vector AS distance,
          topic_categories,
          tags
        FROM {settings.embeddings_table}
        {where_sql}
        ORDER BY distance ASC
        LIMIT %s
    """

    rows: list = []
    # 4) Query Postgres
    try:
        with db.pg_pool.connection() as conn:
            with conn.cursor() as cur:
                cur.execute(sql, params)
                rows = cur.fetchall()
    except Exception:
        raise HTTPException(status_code=500, detail="Database query failed")

    items: List[ChannelItem] = []
    for (cid, title, desc, subs, views, dist, topics, tags) in rows:
        sim = 1.0 / (1.0 + float(dist))
        # Coerce topics/tags to lists if needed
        topics_list = topics if isinstance(topics, list) else []
        tags_list = tags if isinstance(tags, list) else []
        
        # Get thumbnail URL from MongoDB if available
        thumbnail_url = None
        try:
            from app.models.channel import Channel
            channel_data = await Channel.find_one(Channel.id == str(cid))
            if channel_data and channel_data.data.channel_info.snippet.thumbnails:
                thumbnail_url = channel_data.data.channel_info.snippet.thumbnails.high.url
        except Exception:
            # If we can't get thumbnail, continue without it
            pass
        
        items.append(ChannelItem(
            channel_id=str(cid),
            title=title or "",
            description=desc or "",
            similarity=sim,
            subscriber_count=float(subs) if subs is not None else 0.0,
            view_count=float(views) if views is not None else 0.0,
            topics=topics_list,
            tags=tags_list,
            thumbnail_url=thumbnail_url,
        ))

    took_ms = int((time.time() - start) * 1000)
    return RecommendResponse(
        items=items,
        meta={
            "top_k": payload.top_k,
            "strategy": payload.strategy,
            "took_ms": took_ms,
        }
    )




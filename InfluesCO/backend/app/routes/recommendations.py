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
    llm_profile: Optional[str] = None  # AI-generated influencer profile from Groq


class RecommendResponse(BaseModel):
    items: List[ChannelItem]
    meta: dict


@router.post("/influencers", response_model=RecommendResponse)
async def recommend_influencers(payload: RecommendRequest):
    if not settings.effective_postgres_dsn:
        raise HTTPException(status_code=500, detail="Postgres DSN not configured")

    print("\n=== RECOMMENDATION REQUEST DEBUG ===")
    print(f"brand_desc: {payload.brand_desc[:100]}...")
    print(f"top_k: {payload.top_k}")
    print(f"strategy: {payload.strategy}")
    print(f"min_subscribers: {payload.min_subscribers}")
    print(f"max_subscribers: {payload.max_subscribers}")
    print(f"min_views: {payload.min_views}")
    print(f"max_views: {payload.max_views}")

    start = time.time()
    # 1) Embed brand description via HF Inference API
    try:
        emb = await embedding_service.embed(payload.brand_desc)
        print(f"Embedding type: {type(emb)}")
        print(f"Embedding length: {len(emb)}")
        print(f"First 3 elements: {emb[:3]}")
        
        # Convert list to properly formatted string for pgvector
        # pgvector expects format: "[0.1,0.2,0.3]" (no spaces after commas)
        emb_str = "[" + ",".join(str(float(x)) for x in emb) + "]"
        print(f"Embedding string (first 100 chars): {emb_str[:100]}...")
    except Exception as e:
        print(f"Embedding error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=502, detail="Failed to compute embedding")

    # 2) Choose embedding column
    # Note: channel_embeddings_v6 uses 'embedding' column which contains LLM-enhanced embeddings
    # The old table had raw/smoothed/graph columns, but v6 only has 'embedding' (which is the best quality)
    col_map = {
        "raw": "embedding",        # v6 embedding is already LLM-enhanced (better than old raw)
        "smoothed": "embedding",   # v6 uses single high-quality embedding column
        "graph": "embedding",      # v6 uses single high-quality embedding column
    }
    emb_col = col_map.get(payload.strategy, "embedding")

    # 3) Build SQL with optional filters (note: counts stored are raw values, not log1p)
    where = []
    params: list = [emb_str, payload.top_k]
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
          tags,
          llm_profile
        FROM {settings.embeddings_table}
        {where_sql}
        ORDER BY distance ASC
        LIMIT %s
    """
    
    print(f"\n=== SQL QUERY DEBUG ===")
    print(f"SQL query:\n{sql}")
    print(f"WHERE clause: {where_sql if where_sql else 'NONE (no filters)'}")
    print(f"Params count: {len(params)}")
    print(f"Param 1 (embedding) type: {type(params[0])}, length: {len(params[0])}")
    print(f"Param 1 (first 100 chars): {params[0][:100]}")
    print(f"Param 2 (top_k): {params[1]}, type: {type(params[1])}")
    if len(params) > 2:
        print(f"Additional params: {params[2:]}")
    print(f"Executing query...")

    rows: list = []
    # 4) Query Postgres
    try:
        with db.pg_pool.connection() as conn:
            with conn.cursor() as cur:
                print(f"About to execute with params types: {[type(p) for p in params]}")
                print(f"Cursor type: {type(cur)}")
                print(f"Connection type: {type(conn)}")
                
                # Execute the query
                cur.execute(sql, params)
                
                # Fetch all results
                rows = cur.fetchall()
                print(f"Query executed successfully")
                print(f"Rows type: {type(rows)}")
                print(f"Results found: {len(rows)}")
                
                # If no results, let's check if the query actually ran
                if len(rows) == 0:
                    print("⚠️  Zero results - checking query status...")
                    print(f"Cursor status: {cur.closed}")
                    print(f"Row count: {cur.rowcount}")
                    
                    # Try a simple count query
                    cur.execute("SELECT COUNT(*) FROM channel_embeddings_v6")
                    total_count = cur.fetchone()[0]
                    print(f"Total rows in table: {total_count}")
                    
                    # Try the same query but simpler
                    test_sql = "SELECT COUNT(*) FROM channel_embeddings_v6 WHERE embedding IS NOT NULL"
                    cur.execute(test_sql)
                    with_embeddings = cur.fetchone()[0]
                    print(f"Rows with embeddings: {with_embeddings}")
                    
                    # Test if the vector casting is working
                    print("\n🔬 Testing vector casting...")
                    try:
                        # Try to cast the embedding string to vector
                        cast_test_sql = "SELECT %s::vector"
                        cur.execute(cast_test_sql, [params[0]])
                        cast_result = cur.fetchone()
                        print(f"✅ Vector cast successful: {str(cast_result[0])[:50]}...")
                    except Exception as cast_err:
                        print(f"❌ Vector cast FAILED: {cast_err}")
                    
                    # Test with a simple distance query
                    print("\n🔬 Testing distance calculation...")
                    try:
                        simple_dist_sql = """
                            SELECT channel_id, channel_title, embedding <=> %s::vector AS distance
                            FROM channel_embeddings_v6
                            ORDER BY distance ASC
                            LIMIT 3
                        """
                        cur.execute(simple_dist_sql, [params[0]])
                        dist_results = cur.fetchall()
                        print(f"Distance query results: {len(dist_results)}")
                        if len(dist_results) > 0:
                            print(f"First result: {dist_results[0][1]}, distance: {dist_results[0][2]}")
                        else:
                            # Check vector dimensions
                            print("\n🔬 Checking vector dimensions...")
                            cur.execute("SELECT vector_dims(embedding) FROM channel_embeddings_v6 LIMIT 1")
                            db_dim = cur.fetchone()[0]
                            print(f"Database vector dimension: {db_dim}")
                            
                            # Check our input vector dimension
                            cur.execute("SELECT vector_dims(%s::vector)", [params[0]])
                            input_dim = cur.fetchone()[0]
                            print(f"Input vector dimension: {input_dim}")
                            
                            if db_dim != input_dim:
                                print(f"❌ DIMENSION MISMATCH! DB has {db_dim}, input has {input_dim}")
                            else:
                                print(f"✅ Dimensions match: {db_dim}")
                                
                                # Try without the ORDER BY to see if that's the issue
                                print("\n🔬 Testing without ORDER BY...")
                                no_order_sql = """
                                    SELECT channel_id, channel_title, embedding <=> %s::vector AS distance
                                    FROM channel_embeddings_v6
                                    LIMIT 3
                                """
                                cur.execute(no_order_sql, [params[0]])
                                no_order_results = cur.fetchall()
                                print(f"Results without ORDER BY: {len(no_order_results)}")
                                
                    except Exception as dist_err:
                        print(f"❌ Distance query FAILED: {dist_err}")
                        import traceback
                        traceback.print_exc()
                    
    except Exception as e:
        print(f"Database error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Database query failed")

    items: List[ChannelItem] = []
    for (cid, title, desc, subs, views, dist, topics, tags, llm_profile) in rows:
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
            llm_profile=llm_profile or None,  # AI-generated profile from new pipeline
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




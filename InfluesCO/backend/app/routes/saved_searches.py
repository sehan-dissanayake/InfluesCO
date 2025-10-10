from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from datetime import datetime
from bson import ObjectId
import time

from app.models.saved_search import (
    SavedSearch, 
    SavedSearchCreate, 
    SavedSearchUpdate, 
    SavedSearchResponse,
    SavedSearchListResponse
)
from app.dependencies import get_current_user
from app.models.user import User
from app.database import db
from app.routes.activity import log_user_activity
from app.models.activity_log import ActivityType

router = APIRouter(prefix="/saved-searches", tags=["saved-searches"])


@router.post("/", response_model=SavedSearchResponse)
async def save_search(
    search_data: SavedSearchCreate,
    current_user: User = Depends(get_current_user)
):
    """Save a new search for the current user"""
    try:
        saved_search = SavedSearch(
            user_id=str(current_user.id),
            search_name=search_data.search_name,
            brand_description=search_data.brand_description,
            search_results=search_data.search_results,
            search_params=search_data.search_params
        )
        
        await saved_search.insert()
        
        # Log activity
        await log_user_activity(
            user_id=str(current_user.id),
            action_type=ActivityType.CAMPAIGN_CREATED,
            action_data={
                "search_name": search_data.search_name,
                "results_count": len(search_data.search_results),
                "strategy": search_data.search_params.get("strategy", "smoothed")
            }
        )
        
        return SavedSearchResponse(**saved_search.dict())
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save search: {str(e)}")


@router.get("/", response_model=SavedSearchListResponse)
async def get_saved_searches(
    current_user: User = Depends(get_current_user),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50)
):
    """Get all saved searches for the current user with pagination"""
    try:
        skip = (page - 1) * page_size
        
        # Get total count
        total = await SavedSearch.find(SavedSearch.user_id == str(current_user.id)).count()
        
        # Get paginated results, ordered by most recent first
        searches = await SavedSearch.find(
            SavedSearch.user_id == str(current_user.id)
        ).sort(-SavedSearch.created_at).skip(skip).limit(page_size).to_list()
        
        search_responses = [SavedSearchResponse(**search.dict()) for search in searches]
        
        return SavedSearchListResponse(
            searches=search_responses,
            total=total,
            page=page,
            page_size=page_size
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve searches: {str(e)}")


@router.get("/{search_id}", response_model=SavedSearchResponse)
async def get_saved_search(
    search_id: str,
    current_user: User = Depends(get_current_user)
):
    """Get a specific saved search by ID"""
    try:
        if not ObjectId.is_valid(search_id):
            raise HTTPException(status_code=400, detail="Invalid search ID format")
        
        search = await SavedSearch.find_one(
            SavedSearch.id == ObjectId(search_id),
            SavedSearch.user_id == str(current_user.id)
        )
        
        if not search:
            raise HTTPException(status_code=404, detail="Saved search not found")
        
        return SavedSearchResponse(**search.dict())
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve search: {str(e)}")


@router.put("/{search_id}", response_model=SavedSearchResponse)
async def update_saved_search(
    search_id: str,
    search_data: SavedSearchUpdate,
    current_user: User = Depends(get_current_user)
):
    """Update a saved search"""
    try:
        if not ObjectId.is_valid(search_id):
            raise HTTPException(status_code=400, detail="Invalid search ID format")
        
        search = await SavedSearch.find_one(
            SavedSearch.id == ObjectId(search_id),
            SavedSearch.user_id == str(current_user.id)
        )
        
        if not search:
            raise HTTPException(status_code=404, detail="Saved search not found")
        
        # Update fields if provided
        update_data = search_data.dict(exclude_unset=True)
        if update_data:
            update_data["updated_at"] = datetime.utcnow()
            await search.update({"$set": update_data})
            await search.reload()
        
        return SavedSearchResponse(**search.dict())
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update search: {str(e)}")


@router.delete("/{search_id}")
async def delete_saved_search(
    search_id: str,
    current_user: User = Depends(get_current_user)
):
    """Delete a saved search"""
    try:
        if not ObjectId.is_valid(search_id):
            raise HTTPException(status_code=400, detail="Invalid search ID format")
        
        search = await SavedSearch.find_one(
            SavedSearch.id == ObjectId(search_id),
            SavedSearch.user_id == str(current_user.id)
        )
        
        if not search:
            raise HTTPException(status_code=404, detail="Saved search not found")
        
        await search.delete()
        return {"message": "Saved search deleted successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete search: {str(e)}")


@router.post("/{search_id}/rerun", response_model=dict)
async def rerun_saved_search(
    search_id: str,
    current_user: User = Depends(get_current_user)
):
    """Rerun a saved search and return fresh results"""
    try:
        if not ObjectId.is_valid(search_id):
            raise HTTPException(status_code=400, detail="Invalid search ID format")
        
        search = await SavedSearch.find_one(
            SavedSearch.id == ObjectId(search_id),
            SavedSearch.user_id == str(current_user.id)
        )
        
        if not search:
            raise HTTPException(status_code=404, detail="Saved search not found")
        
        # Import here to avoid circular imports
        from app.services.embedding_service import embedding_service
        from app.config import settings
        
        # Rerun the search with the saved parameters
        start = time.time()
        
        # 1) Embed brand description via HF Inference API
        try:
            emb = await embedding_service.embed(search.brand_description)
            emb = str(emb)
        except Exception:
            raise HTTPException(status_code=502, detail="Failed to compute embedding")

        # 2) Choose embedding column
        col_map = {
            "raw": "embedding",
            "smoothed": "smoothed_embedding",
            "graph": "graph_embedding",
        }
        strategy = search.search_params.get("strategy", "smoothed")
        emb_col = col_map.get(strategy, "embedding")
        top_k = search.search_params.get("top_k", 12)

        # 3) Build SQL query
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
            ORDER BY distance ASC
            LIMIT %s
        """

        # 4) Query Postgres
        items = []
        try:
            if not db.pg_pool:
                raise HTTPException(status_code=500, detail="Postgres connection not available")
                
            with db.pg_pool.connection() as conn:
                with conn.cursor() as cur:
                    cur.execute(sql, [emb, top_k])
                    rows = cur.fetchall()
                    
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
                        
                        items.append({
                            "channel_id": str(cid),
                            "title": title or "",
                            "description": desc or "",
                            "similarity": sim,
                            "subscriber_count": float(subs) if subs is not None else 0.0,
                            "view_count": float(views) if views is not None else 0.0,
                            "topics": topics_list,
                            "tags": tags_list,
                            "thumbnail_url": thumbnail_url,
                        })
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Database query failed: {str(e)}")
        
        # Update the search with new results
        await search.update({
            "$set": {
                "search_results": items,
                "updated_at": datetime.utcnow()
            }
        })
        
        return {
            "message": "Search rerun successfully",
            "results": items,
            "updated_at": datetime.utcnow().isoformat()
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to rerun search: {str(e)}")

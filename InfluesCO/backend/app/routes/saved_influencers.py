from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional, Dict, Any
from datetime import datetime
from bson import ObjectId

from app.models.saved_influencer import (
    SavedInfluencer, 
    SavedInfluencerCreate, 
    SavedInfluencerResponse,
    SavedInfluencerListResponse,
    SavedInfluencerCheckResponse
)
from app.dependencies import get_current_user
from app.models.user import User
from app.routes.activity import log_user_activity
from app.models.activity_log import ActivityType

router = APIRouter(prefix="/saved-influencers", tags=["saved-influencers"])


@router.post("/", response_model=SavedInfluencerResponse)
async def save_influencer(
    influencer_data: SavedInfluencerCreate,
    current_user: User = Depends(get_current_user)
):
    """Save an influencer to user's saved list"""
    try:
        # Check if already saved
        existing = await SavedInfluencer.find_one(
            SavedInfluencer.user_id == str(current_user.id),
            SavedInfluencer.channel_id == influencer_data.channel_id
        )
        
        if existing:
            raise HTTPException(
                status_code=400, 
                detail="Influencer already saved"
            )
        
        saved_influencer = SavedInfluencer(
            user_id=str(current_user.id),
            channel_id=influencer_data.channel_id,
            channel_title=influencer_data.channel_title,
            channel_description=influencer_data.channel_description,
            thumbnail_url=influencer_data.thumbnail_url,
            subscriber_count=influencer_data.subscriber_count,
            view_count=influencer_data.view_count,
            topics=influencer_data.topics,
            tags=influencer_data.tags
        )
        
        await saved_influencer.insert()
        
        # Log activity
        await log_user_activity(
            user_id=str(current_user.id),
            action_type=ActivityType.INFLUENCER_SAVED,
            action_data={
                "channel_id": influencer_data.channel_id,
                "channel_title": influencer_data.channel_title,
                "subscriber_count": influencer_data.subscriber_count
            }
        )
        
        # Map created_at to saved_at for frontend compatibility
        response_data = saved_influencer.dict()
        response_data['saved_at'] = response_data.pop('created_at', datetime.utcnow())
        return SavedInfluencerResponse(**response_data)
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save influencer: {str(e)}")


@router.get("/", response_model=SavedInfluencerListResponse)
async def get_saved_influencers(
    current_user: User = Depends(get_current_user),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50)
):
    """Get all saved influencers for the current user with pagination"""
    try:
        skip = (page - 1) * page_size
        
        # Get total count
        total = await SavedInfluencer.find(
            SavedInfluencer.user_id == str(current_user.id)
        ).count()
        
        # Get paginated results, ordered by most recent first
        influencers = await SavedInfluencer.find(
            SavedInfluencer.user_id == str(current_user.id)
        ).sort(-SavedInfluencer.created_at).skip(skip).limit(page_size).to_list()
        
        # Map created_at to saved_at for frontend compatibility
        influencer_responses = []
        for inf in influencers:
            response_data = inf.dict()
            response_data['saved_at'] = response_data.pop('created_at', datetime.utcnow())
            influencer_responses.append(SavedInfluencerResponse(**response_data))
        
        return SavedInfluencerListResponse(
            influencers=influencer_responses,
            total=total,
            page=page,
            page_size=page_size
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve saved influencers: {str(e)}")


@router.get("/check/{channel_id}", response_model=SavedInfluencerCheckResponse)
async def check_saved_influencer(
    channel_id: str,
    current_user: User = Depends(get_current_user)
):
    """Check if an influencer is saved by the current user"""
    try:
        saved_influencer = await SavedInfluencer.find_one(
            SavedInfluencer.user_id == str(current_user.id),
            SavedInfluencer.channel_id == channel_id
        )
        
        if saved_influencer:
            return SavedInfluencerCheckResponse(
                is_saved=True,
                saved_at=saved_influencer.created_at
            )
        else:
            return SavedInfluencerCheckResponse(is_saved=False)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to check saved influencer: {str(e)}")


@router.delete("/{channel_id}")
async def remove_saved_influencer(
    channel_id: str,
    current_user: User = Depends(get_current_user)
):
    """Remove an influencer from user's saved list"""
    try:
        saved_influencer = await SavedInfluencer.find_one(
            SavedInfluencer.user_id == str(current_user.id),
            SavedInfluencer.channel_id == channel_id
        )
        
        if not saved_influencer:
            raise HTTPException(
                status_code=404, 
                detail="Saved influencer not found"
            )
        
        await saved_influencer.delete()
        
        # Log activity
        await log_user_activity(
            user_id=str(current_user.id),
            action_type=ActivityType.INFLUENCER_UNSAVED,
            action_data={
                "channel_id": channel_id,
                "channel_title": saved_influencer.channel_title
            }
        )
        
        return {"message": "Influencer removed from saved list successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to remove saved influencer: {str(e)}")


@router.get("/stats/summary")
async def get_saved_influencers_stats(
    current_user: User = Depends(get_current_user)
):
    """Get summary statistics for saved influencers"""
    try:
        # Get all saved influencers for the user
        influencers = await SavedInfluencer.find(
            SavedInfluencer.user_id == str(current_user.id)
        ).to_list()
        
        total_count = len(influencers)
        total_reach = sum(inf.subscriber_count for inf in influencers)
        total_views = sum(inf.view_count for inf in influencers)
        
        # Get topics distribution
        topic_counts = {}
        for inf in influencers:
            for topic in inf.topics:
                topic_counts[topic] = topic_counts.get(topic, 0) + 1
        
        # Sort topics by count
        top_topics = sorted(topic_counts.items(), key=lambda x: x[1], reverse=True)[:5]
        
        return {
            "total_saved": total_count,
            "total_reach": total_reach,
            "total_views": total_views,
            "top_topics": top_topics,
            "average_subscribers": total_reach / total_count if total_count > 0 else 0,
            "average_views": total_views / total_count if total_count > 0 else 0
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get saved influencers stats: {str(e)}")

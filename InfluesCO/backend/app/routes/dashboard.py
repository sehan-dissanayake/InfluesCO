from fastapi import APIRouter, Depends, HTTPException
from typing import Dict, Any, List
from datetime import datetime, timedelta

from app.dependencies import get_current_user
from app.models.user import User
from app.models.saved_search import SavedSearch
from app.models.saved_influencer import SavedInfluencer
from app.models.activity_log import ActivityLog, ActivityType
from app.routes.activity import _format_activity_for_dashboard

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats")
async def get_dashboard_stats(
    current_user: User = Depends(get_current_user)
):
    """Get aggregated dashboard statistics for the current user"""
    try:
        user_id = str(current_user.id)
        
        # Get saved searches statistics
        total_searches = await SavedSearch.find(
            SavedSearch.user_id == user_id
        ).count()
        
        # Active searches (saved searches from last 30 days)
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        active_searches = await SavedSearch.find(
            SavedSearch.user_id == user_id,
            SavedSearch.created_at >= thirty_days_ago
        ).count()
        
        # Get saved influencers statistics
        saved_influencers = await SavedInfluencer.find(
            SavedInfluencer.user_id == user_id
        ).to_list()
        
        saved_influencers_count = len(saved_influencers)
        total_reach = sum(inf.subscriber_count for inf in saved_influencers)
        
        # Get recent activities (last 10)
        recent_activities = await ActivityLog.find(
            ActivityLog.user_id == user_id
        ).sort(-ActivityLog.timestamp).limit(10).to_list()
        
        # Format activities for dashboard
        formatted_activities = []
        for activity in recent_activities:
            summary = _format_activity_for_dashboard(activity)
            if summary:
                formatted_activities.append(summary)
        
        # Get recent campaigns (saved searches) for display
        recent_campaigns = await SavedSearch.find(
            SavedSearch.user_id == user_id
        ).sort(-SavedSearch.created_at).limit(5).to_list()
        
        # Format campaigns for display
        campaigns_data = []
        for campaign in recent_campaigns:
            campaigns_data.append({
                "id": str(campaign.id),
                "name": campaign.search_name,
                "description": campaign.brand_description[:100] + "..." if len(campaign.brand_description) > 100 else campaign.brand_description,
                "created_at": campaign.created_at,
                "results_count": len(campaign.search_results),
                "strategy": campaign.search_params.get("strategy", "smoothed")
            })
        
        return {
            "active_campaigns": active_searches,
            "total_campaigns": total_searches,
            "saved_influencers": saved_influencers_count,
            "total_reach": total_reach,
            "recent_activities": formatted_activities,
            "campaigns": campaigns_data,
            "stats_summary": {
                "average_subscribers_per_influencer": total_reach / saved_influencers_count if saved_influencers_count > 0 else 0,
                "campaigns_this_month": active_searches,
                "most_used_strategy": _get_most_used_strategy(recent_campaigns),
                "last_activity": formatted_activities[0] if formatted_activities else None
            }
        }
    
    except Exception as e:
        # Return default values if there's an error
        return {
            "active_campaigns": 0,
            "total_campaigns": 0,
            "saved_influencers": 0,
            "total_reach": 0,
            "recent_activities": [],
            "campaigns": [],
            "stats_summary": {
                "average_subscribers_per_influencer": 0,
                "campaigns_this_month": 0,
                "most_used_strategy": "smoothed",
                "last_activity": None
            }
        }


@router.get("/campaigns")
async def get_dashboard_campaigns(
    current_user: User = Depends(get_current_user),
    limit: int = 10
):
    """Get campaigns (saved searches) for dashboard display"""
    try:
        user_id = str(current_user.id)
        
        campaigns = await SavedSearch.find(
            SavedSearch.user_id == user_id
        ).sort(-SavedSearch.created_at).limit(limit).to_list()
        
        campaigns_data = []
        for campaign in campaigns:
            # Calculate total reach for this campaign
            total_reach = 0
            if campaign.search_results:
                for result in campaign.search_results:
                    total_reach += result.get("subscriber_count", 0)
            
            campaigns_data.append({
                "id": str(campaign.id),
                "name": campaign.search_name,
                "description": campaign.brand_description,
                "created_at": campaign.created_at,
                "updated_at": campaign.updated_at,
                "results_count": len(campaign.search_results),
                "total_reach": total_reach,
                "strategy": campaign.search_params.get("strategy", "smoothed"),
                "top_k": campaign.search_params.get("top_k", 12)
            })
        
        return {
            "campaigns": campaigns_data,
            "total": len(campaigns_data)
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get campaigns: {str(e)}")


@router.get("/influencers/summary")
async def get_dashboard_influencers_summary(
    current_user: User = Depends(get_current_user)
):
    """Get saved influencers summary for dashboard"""
    try:
        user_id = str(current_user.id)
        
        influencers = await SavedInfluencer.find(
            SavedInfluencer.user_id == user_id
        ).sort(-SavedInfluencer.created_at).limit(10).to_list()
        
        # Calculate statistics
        total_count = await SavedInfluencer.find(
            SavedInfluencer.user_id == user_id
        ).count()
        
        total_reach = sum(inf.subscriber_count for inf in influencers)
        total_views = sum(inf.view_count for inf in influencers)
        
        # Get topic distribution
        topic_counts = {}
        for inf in influencers:
            for topic in inf.topics:
                topic_counts[topic] = topic_counts.get(topic, 0) + 1
        
        top_topics = sorted(topic_counts.items(), key=lambda x: x[1], reverse=True)[:3]
        
        # Format influencers for display
        influencers_data = []
        for inf in influencers:
            influencers_data.append({
                "id": str(inf.id),
                "channel_id": inf.channel_id,
                "title": inf.channel_title,
                "description": inf.channel_description,
                "thumbnail_url": inf.thumbnail_url,
                "subscriber_count": inf.subscriber_count,
                "view_count": inf.view_count,
                "topics": inf.topics,
                "similarity_score": inf.similarity_score,
                "saved_at": inf.created_at
            })
        
        return {
            "influencers": influencers_data,
            "summary": {
                "total_saved": total_count,
                "total_reach": total_reach,
                "total_views": total_views,
                "average_subscribers": total_reach / total_count if total_count > 0 else 0,
                "top_topics": top_topics
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get influencers summary: {str(e)}")


def _get_most_used_strategy(campaigns: List[SavedSearch]) -> str:
    """Get the most frequently used search strategy"""
    if not campaigns:
        return "smoothed"
    
    strategy_counts = {}
    for campaign in campaigns:
        strategy = campaign.search_params.get("strategy", "smoothed")
        strategy_counts[strategy] = strategy_counts.get(strategy, 0) + 1
    
    return max(strategy_counts.items(), key=lambda x: x[1])[0] if strategy_counts else "smoothed"

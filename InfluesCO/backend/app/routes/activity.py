from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from bson import ObjectId

from app.models.activity_log import (
    ActivityLog, 
    ActivityLogCreate, 
    ActivityLogResponse,
    ActivityLogListResponse,
    ActivitySummary,
    ActivityType
)
from app.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/activity", tags=["activity"])


@router.post("/log", response_model=ActivityLogResponse)
async def log_activity(
    activity_data: ActivityLogCreate,
    current_user: User = Depends(get_current_user)
):
    """Log a user activity"""
    try:
        activity_log = ActivityLog(
            user_id=str(current_user.id),
            action_type=activity_data.action_type,
            action_data=activity_data.action_data
        )
        
        await activity_log.insert()
        return ActivityLogResponse(**activity_log.dict())
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to log activity: {str(e)}")


@router.get("/recent", response_model=List[ActivitySummary])
async def get_recent_activities(
    current_user: User = Depends(get_current_user),
    limit: int = Query(10, ge=1, le=50)
):
    """Get recent activities for the current user formatted for dashboard display"""
    try:
        # Get recent activities
        activities = await ActivityLog.find(
            ActivityLog.user_id == str(current_user.id)
        ).sort(-ActivityLog.timestamp).limit(limit).to_list()
        
        # Format activities for dashboard display
        formatted_activities = []
        for activity in activities:
            summary = _format_activity_for_dashboard(activity)
            if summary:
                formatted_activities.append(summary)
        
        return formatted_activities
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get recent activities: {str(e)}")


@router.get("/", response_model=ActivityLogListResponse)
async def get_activity_logs(
    current_user: User = Depends(get_current_user),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    action_type: Optional[ActivityType] = None
):
    """Get activity logs for the current user with pagination and filtering"""
    try:
        skip = (page - 1) * page_size
        
        # Build query
        query = {"user_id": str(current_user.id)}
        if action_type:
            query["action_type"] = action_type
        
        # Get total count
        total = await ActivityLog.find(query).count()
        
        # Get paginated results
        activities = await ActivityLog.find(query).sort(-ActivityLog.timestamp).skip(skip).limit(page_size).to_list()
        
        activity_responses = [ActivityLogResponse(**activity.dict()) for activity in activities]
        
        return ActivityLogListResponse(
            activities=activity_responses,
            total=total,
            page=page,
            page_size=page_size
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get activity logs: {str(e)}")


def _format_activity_for_dashboard(activity: ActivityLog) -> Optional[ActivitySummary]:
    """Format an activity log entry for dashboard display"""
    action_data = activity.action_data or {}
    
    # Map activity types to dashboard-friendly format
    activity_mapping = {
        ActivityType.SEARCH_PERFORMED: {
            "title": "Search Performed",
            "description": f"Searched for influencers with '{action_data.get('search_name', 'Unknown')}'",
            "icon": "search"
        },
        ActivityType.INFLUENCER_VIEWED: {
            "title": "Influencer Viewed",
            "description": f"Viewed {action_data.get('channel_title', 'Unknown Channel')}",
            "icon": "eye"
        },
        ActivityType.INFLUENCER_SAVED: {
            "title": "Influencer Saved",
            "description": f"Saved {action_data.get('channel_title', 'Unknown Channel')} to favorites",
            "icon": "heart"
        },
        ActivityType.INFLUENCER_UNSAVED: {
            "title": "Influencer Removed",
            "description": f"Removed {action_data.get('channel_title', 'Unknown Channel')} from favorites",
            "icon": "heart-off"
        },
        ActivityType.CAMPAIGN_CREATED: {
            "title": "Search Saved",
            "description": f"Saved search '{action_data.get('search_name', 'Unknown')}'",
            "icon": "search"
        },
        ActivityType.CAMPAIGN_RERUN: {
            "title": "Search Updated",
            "description": f"Updated search '{action_data.get('search_name', 'Unknown')}'",
            "icon": "refresh"
        },
        ActivityType.SUBSCRIPTION_CHANGED: {
            "title": "Subscription Updated",
            "description": f"Changed to {action_data.get('plan_type', 'Unknown')} plan",
            "icon": "credit-card"
        },
        ActivityType.PROFILE_UPDATED: {
            "title": "Profile Updated",
            "description": "Updated profile information",
            "icon": "user"
        },
        ActivityType.LOGIN: {
            "title": "Logged In",
            "description": "Successfully logged into account",
            "icon": "log-in"
        },
        ActivityType.LOGOUT: {
            "title": "Logged Out",
            "description": "Logged out of account",
            "icon": "log-out"
        }
    }
    
    mapping = activity_mapping.get(activity.action_type)
    if not mapping:
        return None
    
    # Format timestamp
    now = datetime.utcnow()
    diff = now - activity.timestamp
    
    if diff.days > 0:
        timestamp_str = f"{diff.days} day{'s' if diff.days > 1 else ''} ago"
    elif diff.seconds > 3600:
        hours = diff.seconds // 3600
        timestamp_str = f"{hours} hour{'s' if hours > 1 else ''} ago"
    elif diff.seconds > 60:
        minutes = diff.seconds // 60
        timestamp_str = f"{minutes} minute{'s' if minutes > 1 else ''} ago"
    else:
        timestamp_str = "Just now"
    
    return ActivitySummary(
        id=str(activity.id),
        type=activity.action_type.value,
        title=mapping["title"],
        description=mapping["description"],
        timestamp=timestamp_str,
        icon=mapping["icon"],
        metadata=action_data
    )


# Helper function to log activities from other routes
async def log_user_activity(
    user_id: str,
    action_type: ActivityType,
    action_data: Dict[str, Any] = None
) -> None:
    """Helper function to log user activities from other routes"""
    try:
        activity_log = ActivityLog(
            user_id=user_id,
            action_type=action_type,
            action_data=action_data or {}
        )
        await activity_log.insert()
    except Exception as e:
        # Don't raise exception for logging failures to avoid breaking main functionality
        print(f"Failed to log activity: {e}")

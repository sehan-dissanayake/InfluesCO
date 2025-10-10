from beanie import Document
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
from enum import Enum
from bson import ObjectId


class ActivityType(str, Enum):
    """Types of activities that can be logged"""
    SEARCH_PERFORMED = "search_performed"
    INFLUENCER_VIEWED = "influencer_viewed"
    INFLUENCER_SAVED = "influencer_saved"
    INFLUENCER_UNSAVED = "influencer_unsaved"
    CAMPAIGN_CREATED = "campaign_created"  # Saved search created
    CAMPAIGN_RERUN = "campaign_rerun"
    SUBSCRIPTION_CHANGED = "subscription_changed"
    PROFILE_UPDATED = "profile_updated"
    LOGIN = "login"
    LOGOUT = "logout"


class ActivityLog(Document):
    """Model for logging user activities"""
    user_id: str = Field(..., description="ID of the user who performed the activity")
    action_type: ActivityType = Field(..., description="Type of activity performed")
    action_data: Dict[str, Any] = Field(default={}, description="Additional data about the activity")
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "activity_logs"
        indexes = [
            "user_id",
            "action_type",
            "timestamp",
            ("user_id", "timestamp"),  # Compound index for user's activities ordered by date
            ("user_id", "action_type"),  # Compound index for filtering by user and action
        ]

    def dict(self, **kwargs):
        d = super().dict(**kwargs)
        # Convert ObjectId to string for JSON serialization
        if 'id' in d and isinstance(d['id'], ObjectId):
            d['id'] = str(d['id'])
        return d


# Pydantic models for API requests/responses
class ActivityLogCreate(BaseModel):
    """Request model for logging an activity"""
    action_type: ActivityType
    action_data: Dict[str, Any] = Field(default={})


class ActivityLogResponse(BaseModel):
    """Response model for activity log data"""
    id: str
    user_id: str
    action_type: ActivityType
    action_data: Dict[str, Any]
    timestamp: datetime
    
    class Config:
        from_attributes = True


class ActivityLogListResponse(BaseModel):
    """Response model for listing activity logs"""
    activities: List[ActivityLogResponse]
    total: int
    page: int
    page_size: int


class ActivitySummary(BaseModel):
    """Summary model for dashboard activity display"""
    id: str
    type: str
    title: str
    description: str
    timestamp: str
    icon: str
    metadata: Optional[Dict[str, Any]] = None

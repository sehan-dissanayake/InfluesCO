from beanie import Document
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
from bson import ObjectId


class SavedInfluencer(Document):
    """Model for saving individual influencers/channels"""
    user_id: str = Field(..., description="ID of the user who saved the influencer")
    channel_id: str = Field(..., description="YouTube channel ID")
    channel_title: str = Field(..., description="Channel title")
    channel_description: Optional[str] = Field(None, description="Channel description")
    thumbnail_url: Optional[str] = Field(None, description="Channel thumbnail URL")
    subscriber_count: float = Field(default=0.0, description="Number of subscribers")
    view_count: float = Field(default=0.0, description="Total view count")
    topics: list = Field(default=[], description="Channel topic categories")
    tags: list = Field(default=[], description="Channel tags")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "saved_influencers"
        indexes = [
            "user_id",
            "channel_id",
            ("user_id", "channel_id"),  # Compound index to prevent duplicates
            "created_at",
            ("user_id", "created_at"),  # Compound index for user's saved influencers ordered by date
        ]

    def dict(self, **kwargs):
        d = super().dict(**kwargs)
        # Convert ObjectId to string for JSON serialization
        if 'id' in d and isinstance(d['id'], ObjectId):
            d['id'] = str(d['id'])
        return d


# Pydantic models for API requests/responses
class SavedInfluencerCreate(BaseModel):
    """Request model for saving an influencer"""
    channel_id: str = Field(..., min_length=1)
    channel_title: str = Field(..., min_length=1)
    channel_description: Optional[str] = None
    thumbnail_url: Optional[str] = None
    subscriber_count: float = Field(default=0.0, ge=0)
    view_count: float = Field(default=0.0, ge=0)
    topics: list = Field(default=[])
    tags: list = Field(default=[])


class SavedInfluencerResponse(BaseModel):
    """Response model for saved influencer data"""
    id: str
    user_id: str
    channel_id: str
    channel_title: str
    channel_description: Optional[str]
    thumbnail_url: Optional[str]
    subscriber_count: float
    view_count: float
    topics: list
    tags: list
    saved_at: datetime  # Changed from created_at to saved_at for frontend compatibility
    
    class Config:
        from_attributes = True


class SavedInfluencerListResponse(BaseModel):
    """Response model for listing saved influencers"""
    influencers: list[SavedInfluencerResponse]
    total: int
    page: int
    page_size: int


class SavedInfluencerCheckResponse(BaseModel):
    """Response model for checking if influencer is saved"""
    is_saved: bool
    saved_at: Optional[datetime] = None

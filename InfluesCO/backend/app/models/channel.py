from beanie import Document
from pydantic import BaseModel, Field, ConfigDict, field_validator
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class InfluencerTier(str, Enum):
    NANO_INFLUENCER = "Nano-Influencer"
    MICRO_INFLUENCER = "Micro-Influencer"
    MID_TIER_INFLUENCER = "Mid-Tier Influencer"
    MACRO_INFLUENCER = "Macro-Influencer"
    MEGA_INFLUENCER = "Mega-Influencer"


# MongoDB Document Models using Beanie
class Thumbnail(BaseModel):
    url: str
    width: int
    height: int


class Thumbnails(BaseModel):
    default: Thumbnail
    medium: Thumbnail
    high: Thumbnail


class Snippet(BaseModel):
    title: str
    description: str
    customUrl: Optional[str] = None
    publishedAt: str
    thumbnails: Thumbnails
    localized: Dict[str, str]
    country: Optional[str] = None


class Statistics(BaseModel):
    viewCount: str
    subscriberCount: str
    hiddenSubscriberCount: bool
    videoCount: str


class TopicDetails(BaseModel):
    topicIds: Optional[List[str]] = None
    topicCategories: Optional[List[str]] = None


class BrandingChannel(BaseModel):
    title: str
    description: Optional[str] = None
    keywords: Optional[str] = None
    unsubscribedTrailer: Optional[str] = None
    country: Optional[str] = None


class BrandingImage(BaseModel):
    bannerExternalUrl: Optional[str] = None


class BrandingSettings(BaseModel):
    channel: BrandingChannel
    image: Optional[BrandingImage] = None


class ChannelInfo(BaseModel):
    kind: str
    etag: str
    id: str
    snippet: Snippet
    contentDetails: Optional[Dict[str, Any]] = None
    statistics: Statistics
    topicDetails: Optional[TopicDetails] = None
    brandingSettings: Optional[BrandingSettings] = None


class ChannelData(BaseModel):
    channel_info: ChannelInfo
    original_search_name: Optional[str] = None


class Channel(Document):
    id: str = Field(alias="_id")
    uploaded_at: datetime
    data: ChannelData
    
    class Settings:
        name = "channels"


class ChannelSummary(Document):
    id: str = Field(alias="_id")
    channel_id: str
    channel_title: str
    extracted_at: Optional[datetime] = None  # Made optional to handle legacy data
    last_updated: str
    cluster_id: int
    
    @field_validator('last_updated', mode='before')
    @classmethod
    def convert_datetime_to_string(cls, v):
        """Convert datetime to string if needed"""
        if isinstance(v, datetime):
            return v.isoformat()
        return v
    
    class Settings:
        name = "channel_summaries"


class PredictionData(BaseModel):
    date: str
    predicted_subscriber_count: int
    predicted_view_count: int


class ModelParams(BaseModel):
    """Model parameters for predictions - flexible to handle different formats"""
    model_config = ConfigDict(protected_namespaces=(), extra="allow")
    
    # New format fields
    order: Optional[List[int]] = None
    seasonal_order: Optional[List[int]] = None
    
    # Old format fields (for backward compatibility)
    daily_seasonality: Optional[bool] = None
    hourly_seasonality: Optional[bool] = None


class ChannelPrediction(Document):
    model_config = ConfigDict(protected_namespaces=())
    
    channel_id: str
    forecast_period_days: int
    generated_at: str
    model_params: ModelParams
    model_type: str
    predictions: List[PredictionData]
    
    class Settings:
        name = "channel_predictions"


# Response Models for API
class ChannelBasicDetails(BaseModel):
    channel_id: str
    channel_name: str
    description: str
    picture: str
    thumbnail_pictures: List[str]
    subscriber_count: int
    video_count: int
    total_view_count: int
    cluster_id: int
    tier: InfluencerTier


class ChannelPredictions(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    subscriber_growth: List[PredictionData]
    view_count_growth: List[PredictionData]
    forecast_period_days: int
    model_type: str
    generated_at: str


class TopicCategory(BaseModel):
    name: str
    url: str


class ChannelAnalysisResponse(BaseModel):
    basic_details: ChannelBasicDetails
    predictions: Optional[ChannelPredictions] = None
    topic_categories: List[TopicCategory]
    branding_keywords: List[str]


class LookalikeChannelItem(BaseModel):
    channel_id: str
    channel_name: str
    picture: str
    subscriber_count: int
    tier: InfluencerTier
    description: str


class LookalikeChannelsResponse(BaseModel):
    cluster_id: int
    total_channels: int
    channels: List[LookalikeChannelItem]
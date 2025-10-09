from typing import Optional, List
import logging
from fastapi import HTTPException, status

from app.models.channel import (
    Channel, ChannelSummary, ChannelPrediction,
    ChannelBasicDetails, ChannelPredictions, TopicCategory,
    ChannelAnalysisResponse, LookalikeChannelItem, LookalikeChannelsResponse,
    InfluencerTier
)

logger = logging.getLogger(__name__)


class ChannelService:
    
    @staticmethod
    def calculate_tier(subscriber_count: int) -> InfluencerTier:
        if subscriber_count >= 1_000_000:
            return InfluencerTier.MEGA_INFLUENCER
        elif subscriber_count >= 500_000:
            return InfluencerTier.MACRO_INFLUENCER
        elif subscriber_count >= 50_000:
            return InfluencerTier.MID_TIER_INFLUENCER
        elif subscriber_count >= 1_000:
            return InfluencerTier.MICRO_INFLUENCER
        else:
            return InfluencerTier.NANO_INFLUENCER
    
    @staticmethod
    def extract_topic_categories(channel_data: Channel) -> List[TopicCategory]:
        topic_categories = []
        
        if (channel_data.data.channel_info.topicDetails and 
            channel_data.data.channel_info.topicDetails.topicCategories):
            
            for category_url in channel_data.data.channel_info.topicDetails.topicCategories:
                # Extract category name from Wikipedia URL
                category_name = category_url.split("/")[-1].replace("_", " ")
                topic_categories.append(TopicCategory(
                    name=category_name,
                    url=category_url
                ))
        
        return topic_categories
    
    @staticmethod
    def extract_branding_keywords(channel_data: Channel) -> List[str]:
        keywords = []
        
        if (channel_data.data.channel_info.brandingSettings and 
            channel_data.data.channel_info.brandingSettings.channel.keywords):
            
            keywords_string = channel_data.data.channel_info.brandingSettings.channel.keywords
            # Split by quotes and filter out empty strings
            raw_keywords = keywords_string.replace('"', '').split()
            keywords = [kw.strip() for kw in raw_keywords if kw.strip()]
        
        return keywords
    
    @staticmethod
    def extract_thumbnail_pictures(channel_data: Channel) -> List[str]:
        thumbnails = channel_data.data.channel_info.snippet.thumbnails
        return [
            thumbnails.default.url,
            thumbnails.medium.url,
            thumbnails.high.url
        ]
    
    @staticmethod
    async def get_channel_analysis(channel_id: str) -> ChannelAnalysisResponse:
        try:
            # Get channel data
            channel_data = await Channel.find_one(Channel.id == channel_id)
            if not channel_data:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Channel {channel_id} not found"
                )
            
            # Get cluster information
            channel_summary = await ChannelSummary.find_one(ChannelSummary.channel_id == channel_id)
            cluster_id = channel_summary.cluster_id if channel_summary else 0
            
            # Get predictions data
            predictions_data = await ChannelPrediction.find_one(ChannelPrediction.channel_id == channel_id)
            
            # Extract basic channel information
            channel_info = channel_data.data.channel_info
            statistics = channel_info.statistics
            
            subscriber_count = int(statistics.subscriberCount)
            video_count = int(statistics.videoCount)
            total_view_count = int(statistics.viewCount)
            
            # Create basic details
            basic_details = ChannelBasicDetails(
                channel_id=channel_id,
                channel_name=channel_info.snippet.title,
                description=channel_info.snippet.description,
                picture=channel_info.snippet.thumbnails.high.url,
                thumbnail_pictures=ChannelService.extract_thumbnail_pictures(channel_data),
                subscriber_count=subscriber_count,
                video_count=video_count,
                total_view_count=total_view_count,
                cluster_id=cluster_id,
                tier=ChannelService.calculate_tier(subscriber_count)
            )
            
            # Process predictions if available
            predictions = None
            if predictions_data:
                predictions = ChannelPredictions(
                    subscriber_growth=predictions_data.predictions,
                    view_count_growth=predictions_data.predictions,  # Same data contains both
                    forecast_period_days=predictions_data.forecast_period_days,
                    model_type=predictions_data.model_type,
                    generated_at=predictions_data.generated_at
                )
            
            # Extract topic categories
            topic_categories = ChannelService.extract_topic_categories(channel_data)
            
            # Extract branding keywords
            branding_keywords = ChannelService.extract_branding_keywords(channel_data)
            
            return ChannelAnalysisResponse(
                basic_details=basic_details,
                predictions=predictions,
                topic_categories=topic_categories,
                branding_keywords=branding_keywords
            )
            
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error getting channel analysis for {channel_id}: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to get channel analysis"
            )
    
    @staticmethod
    async def get_lookalike_channels(cluster_id: int, exclude_channel_id: Optional[str] = None) -> LookalikeChannelsResponse:
        try:
            # Find all channel summaries with the same cluster_id using raw MongoDB query
            # to avoid Pydantic validation issues with missing fields
            from app.database import db
            from app.config import settings
            
            collection = db.client[settings.database_name].channel_summaries
            
            # Build query
            query = {"cluster_id": cluster_id}
            if exclude_channel_id:
                query["channel_id"] = {"$ne": exclude_channel_id}
            
            # Get channel summaries using raw MongoDB query
            channel_summaries_cursor = collection.find(query)
            channel_summaries = await channel_summaries_cursor.to_list(length=None)
            
            if not channel_summaries:
                return LookalikeChannelsResponse(
                    cluster_id=cluster_id,
                    total_channels=0,
                    channels=[]
                )
            
            lookalike_channels = []
            
            # Get detailed information for each channel
            for summary_doc in channel_summaries:
                try:
                    channel_id = summary_doc.get("channel_id")
                    if not channel_id:
                        continue
                        
                    channel_data = await Channel.find_one(Channel.id == channel_id)
                    if channel_data:
                        channel_info = channel_data.data.channel_info
                        statistics = channel_info.statistics
                        subscriber_count = int(statistics.subscriberCount)
                        
                        lookalike_channel = LookalikeChannelItem(
                            channel_id=channel_id,
                            channel_name=channel_info.snippet.title,
                            picture=channel_info.snippet.thumbnails.high.url,
                            subscriber_count=subscriber_count,
                            tier=ChannelService.calculate_tier(subscriber_count),
                            description=channel_info.snippet.description[:200] + "..." if len(channel_info.snippet.description) > 200 else channel_info.snippet.description
                        )
                        lookalike_channels.append(lookalike_channel)
                except Exception as e:
                    logger.warning(f"Failed to get data for channel {summary_doc.get('channel_id', 'unknown')}: {str(e)}")
                    continue
            
            # Sort by subscriber count (descending)
            lookalike_channels.sort(key=lambda x: x.subscriber_count, reverse=True)
            
            return LookalikeChannelsResponse(
                cluster_id=cluster_id,
                total_channels=len(lookalike_channels),
                channels=lookalike_channels
            )
            
        except Exception as e:
            logger.error(f"Error getting lookalike channels for cluster {cluster_id}: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to get lookalike channels"
            )
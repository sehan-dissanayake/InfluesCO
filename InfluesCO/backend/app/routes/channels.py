from fastapi import APIRouter, HTTPException, status, Query
from typing import Optional
import logging

from app.services.channel_service import ChannelService
from app.models.channel import ChannelAnalysisResponse, LookalikeChannelsResponse

router = APIRouter(prefix="/channels", tags=["channels"])
logger = logging.getLogger(__name__)


@router.get("/{channel_id}/analysis", response_model=ChannelAnalysisResponse)
async def get_channel_analysis(channel_id: str):
    try:
        logger.info(f"Getting channel analysis for: {channel_id}")
        analysis_data = await ChannelService.get_channel_analysis(channel_id)
        return analysis_data
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error in get_channel_analysis: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/lookalike/{cluster_id}", response_model=LookalikeChannelsResponse)
async def get_lookalike_channels(
    cluster_id: int, 
    exclude_channel_id: Optional[str] = Query(None, description="Channel ID to exclude from results")
):
    try:
        logger.info(f"Getting lookalike channels for cluster: {cluster_id}")
        if exclude_channel_id:
            logger.info(f"Excluding channel: {exclude_channel_id}")
        
        lookalike_data = await ChannelService.get_lookalike_channels(cluster_id, exclude_channel_id)
        return lookalike_data
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error in get_lookalike_channels: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/{channel_id}/basic")
async def get_channel_basic_info(channel_id: str):
    from app.models.channel import Channel, ChannelSummary
    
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
        
        return {
            "channel_id": channel_id,
            "title": channel_data.data.channel_info.snippet.title,
            "subscriber_count": channel_data.data.channel_info.statistics.subscriberCount,
            "cluster_id": channel_summary.cluster_id if channel_summary else None,
            "found_in_channels": True,
            "found_in_summaries": channel_summary is not None
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting basic channel info: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get channel information"
        )
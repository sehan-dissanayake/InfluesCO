from fastapi import APIRouter, HTTPException, status, Query
from typing import Optional, List
import logging

from app.services.channel_service import ChannelService
from app.models.channel import ChannelAnalysisResponse, LookalikeChannelsResponse
from pydantic import BaseModel

router = APIRouter(prefix="/channels", tags=["channels"])
logger = logging.getLogger(__name__)


class AutocompleteResult(BaseModel):
    channel_id: str
    title: str
    subscriber_count: str
    cluster_id: Optional[int] = None


@router.get("/autocomplete", response_model=List[AutocompleteResult])
async def autocomplete_channels(
    query: str = Query(..., min_length=1, description="Search query for channel name"),
    limit: int = Query(10, ge=1, le=20, description="Maximum number of results")
):
    """
    Get channel suggestions based on partial name match.
    Returns a list of channels that match the search query.
    """
    from app.models.channel import Channel, ChannelSummary
    import re
    
    try:
        logger.info(f"Autocomplete search for: {query}")
        
        # Search for channels with partial name match (case-insensitive)
        channel_results = await Channel.find({
            "data.channel_info.snippet.title": {
                "$regex": re.escape(query),
                "$options": "i"
            }
        }).limit(limit).to_list()
        
        if not channel_results:
            return []
        
        # Get cluster information for all channels using raw query to avoid validation errors
        channel_ids = [str(ch.id) for ch in channel_results]
        
        # Use get_motor_collection to bypass Pydantic validation
        cluster_map = {}
        try:
            summaries_collection = ChannelSummary.get_motor_collection()
            summaries_cursor = summaries_collection.find({
                "channel_id": {"$in": channel_ids}
            })
            
            async for summary in summaries_cursor:
                cluster_map[summary["channel_id"]] = summary.get("cluster_id")
        except Exception as e:
            logger.warning(f"Could not fetch cluster info: {str(e)}")
            # Continue without cluster info
        
        # Build response
        results = []
        for channel in channel_results:
            channel_id = str(channel.id)
            results.append(AutocompleteResult(
                channel_id=channel_id,
                title=channel.data.channel_info.snippet.title,
                subscriber_count=channel.data.channel_info.statistics.subscriberCount,
                cluster_id=cluster_map.get(channel_id)
            ))
        
        logger.info(f"Found {len(results)} autocomplete results for: {query}")
        return results
        
    except Exception as e:
        logger.error(f"Error in autocomplete_channels: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to search channels"
        )


@router.get("/analyze-by-name/{channel_name}", response_model=ChannelAnalysisResponse)
async def analyze_channel_by_name(channel_name: str):
    from app.models.channel import Channel
    import re
    
    try:
        logger.info(f"Searching for channel with name: {channel_name}")
        
        # Search for channel by exact title (case-insensitive)
        # First try exact match
        channel_data = await Channel.find_one({
            "$expr": {
                "$eq": [
                    {"$toLower": "$data.channel_info.snippet.title"},
                    channel_name.lower()
                ]
            }
        })
        
        # If exact match fails, try partial match
        if not channel_data:
            logger.info(f"Exact match failed, trying partial match for: {channel_name}")
            channel_data = await Channel.find_one({
                "data.channel_info.snippet.title": {
                    "$regex": re.escape(channel_name),
                    "$options": "i"
                }
            })
        
        if not channel_data:
            logger.error(f"Channel with name '{channel_name}' not found")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Channel with name '{channel_name}' not found"
            )
        
        channel_id = str(channel_data.id)
        actual_title = channel_data.data.channel_info.snippet.title
        logger.info(f"Found channel ID: {channel_id} with title: '{actual_title}' for search: '{channel_name}'")
        
        # Get full analysis using existing service
        analysis_data = await ChannelService.get_channel_analysis(channel_id)
        return analysis_data
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error in analyze_channel_by_name: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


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
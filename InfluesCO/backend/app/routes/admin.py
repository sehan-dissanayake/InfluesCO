from fastapi import APIRouter, HTTPException, status, Depends, Query
from typing import Optional, List
import logging
from datetime import datetime

from app.models.user import User, UserResponse, UserRole
from app.models.channel import Channel, ChannelSummary
from app.dependencies import get_current_admin_user
from pydantic import BaseModel, EmailStr

router = APIRouter(prefix="/admin", tags=["admin"])
logger = logging.getLogger(__name__)


# Pydantic models for admin operations
class UserListResponse(BaseModel):
    users: List[UserResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class UserUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    is_active: Optional[bool] = None
    is_verified: Optional[bool] = None
    role: Optional[UserRole] = None


class ChannelListItem(BaseModel):
    id: str
    channel_id: str
    title: str
    subscriber_count: str
    video_count: str
    view_count: str
    description: str
    thumbnail_url: str
    published_at: str
    country: Optional[str] = None
    cluster_id: Optional[int] = None


class ChannelListResponse(BaseModel):
    channels: List[ChannelListItem]
    total: int
    page: int
    page_size: int
    total_pages: int


class StatsResponse(BaseModel):
    total_users: int
    total_brands: int
    total_admins: int
    active_users: int
    inactive_users: int
    total_channels: int


# ==================== USER MANAGEMENT ENDPOINTS ====================

@router.get("/users", response_model=UserListResponse)
async def get_all_users(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=100, description="Items per page"),
    search: Optional[str] = Query(None, description="Search by name or email"),
    role: Optional[UserRole] = Query(None, description="Filter by role"),
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    current_user: User = Depends(get_current_admin_user)
):
    """Get all users with pagination and filtering (Admin only)"""
    try:
        # Build query filter
        query_filter = {}
        
        if search:
            query_filter["$or"] = [
                {"full_name": {"$regex": search, "$options": "i"}},
                {"email": {"$regex": search, "$options": "i"}}
            ]
        
        if role:
            query_filter["role"] = role
        
        if is_active is not None:
            query_filter["is_active"] = is_active
        
        # Get total count
        total = await User.find(query_filter).count()
        
        # Calculate pagination
        skip = (page - 1) * page_size
        total_pages = (total + page_size - 1) // page_size
        
        # Fetch users
        users = await User.find(query_filter).skip(skip).limit(page_size).to_list()
        
        # Convert to response models
        user_responses = [
            UserResponse(
                id=str(user.id),
                email=user.email,
                full_name=user.full_name,
                role=user.role,
                is_active=user.is_active,
                is_verified=user.is_verified,
                profile_image=user.profile_image,
                created_at=user.created_at
            )
            for user in users
        ]
        
        return UserListResponse(
            users=user_responses,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )
        
    except Exception as e:
        logger.error(f"Error fetching users: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch users"
        )


@router.get("/users/{user_id}", response_model=UserResponse)
async def get_user_by_id(
    user_id: str,
    current_user: User = Depends(get_current_admin_user)
):
    """Get a specific user by ID (Admin only)"""
    try:
        user = await User.get(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        return UserResponse(
            id=str(user.id),
            email=user.email,
            full_name=user.full_name,
            role=user.role,
            is_active=user.is_active,
            is_verified=user.is_verified,
            profile_image=user.profile_image,
            created_at=user.created_at
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching user {user_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch user"
        )


@router.put("/users/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: str,
    user_update: UserUpdateRequest,
    current_user: User = Depends(get_current_admin_user)
):
    """Update a user (Admin only)"""
    try:
        user = await User.get(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Update fields if provided
        update_data = {}
        if user_update.full_name is not None:
            update_data["full_name"] = user_update.full_name
        if user_update.is_active is not None:
            update_data["is_active"] = user_update.is_active
        if user_update.is_verified is not None:
            update_data["is_verified"] = user_update.is_verified
        if user_update.role is not None:
            update_data["role"] = user_update.role
        
        if update_data:
            update_data["updated_at"] = datetime.utcnow()
            await user.set(update_data)
        
        return UserResponse(
            id=str(user.id),
            email=user.email,
            full_name=user.full_name,
            role=user.role,
            is_active=user.is_active,
            is_verified=user.is_verified,
            profile_image=user.profile_image,
            created_at=user.created_at
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating user {user_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update user"
        )


@router.delete("/users/{user_id}")
async def delete_user(
    user_id: str,
    current_user: User = Depends(get_current_admin_user)
):
    """Delete a user (Admin only)"""
    try:
        # Prevent admin from deleting themselves
        if str(current_user.id) == user_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot delete your own account"
            )
        
        user = await User.get(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        await user.delete()
        
        return {"message": "User deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting user {user_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete user"
        )


# ==================== CHANNEL MANAGEMENT ENDPOINTS ====================

@router.get("/channels", response_model=ChannelListResponse)
async def get_all_channels(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    search: Optional[str] = Query(None, description="Search by channel name"),
    current_user: User = Depends(get_current_admin_user)
):
    """Get all channels with pagination (Admin only)"""
    try:
        # Build query filter
        query_filter = {}
        
        if search:
            query_filter["data.channel_info.snippet.title"] = {
                "$regex": search,
                "$options": "i"
            }
        
        # Get total count
        total = await Channel.find(query_filter).count()
        
        # Calculate pagination
        skip = (page - 1) * page_size
        total_pages = (total + page_size - 1) // page_size
        
        # Fetch channels
        channels = await Channel.find(query_filter).skip(skip).limit(page_size).to_list()
        
        # Try to get cluster info from ChannelSummary
        channel_summaries = {}
        try:
            summaries = await ChannelSummary.find_all().to_list()
            for summary in summaries:
                channel_summaries[summary.channel_id] = summary.cluster_id
        except:
            pass
        
        # Convert to response models
        channel_responses = []
        for channel in channels:
            try:
                channel_id = channel.data.channel_info.id
                channel_responses.append(
                    ChannelListItem(
                        id=str(channel.id),
                        channel_id=channel_id,
                        title=channel.data.channel_info.snippet.title,
                        subscriber_count=channel.data.channel_info.statistics.subscriberCount,
                        video_count=channel.data.channel_info.statistics.videoCount,
                        view_count=channel.data.channel_info.statistics.viewCount,
                        description=channel.data.channel_info.snippet.description[:200] if channel.data.channel_info.snippet.description else "",
                        thumbnail_url=channel.data.channel_info.snippet.thumbnails.high.url,
                        published_at=channel.data.channel_info.snippet.publishedAt,
                        country=channel.data.channel_info.snippet.country if hasattr(channel.data.channel_info.snippet, 'country') else None,
                        cluster_id=channel_summaries.get(channel_id)
                    )
                )
            except Exception as e:
                logger.warning(f"Error processing channel {channel.id}: {str(e)}")
                continue
        
        return ChannelListResponse(
            channels=channel_responses,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )
        
    except Exception as e:
        logger.error(f"Error fetching channels: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch channels"
        )


@router.delete("/channels/{channel_id}")
async def delete_channel(
    channel_id: str,
    current_user: User = Depends(get_current_admin_user)
):
    """Delete a channel from both MongoDB and PostgreSQL (Admin only)"""
    from app.database import db
    
    try:
        channel = await Channel.get(channel_id)
        if not channel:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Channel not found"
            )
        
        youtube_channel_id = channel.data.channel_info.id
        
        # Delete from MongoDB
        await channel.delete()
        logger.info(f"Deleted channel {youtube_channel_id} from MongoDB")
        
        # Also try to delete associated channel summary from MongoDB
        try:
            # Use raw MongoDB query to avoid Pydantic validation issues
            collection = ChannelSummary.get_motor_collection()
            result = await collection.delete_one({"channel_id": youtube_channel_id})
            if result.deleted_count > 0:
                logger.info(f"Deleted channel summary for {youtube_channel_id} from MongoDB")
        except Exception as e:
            logger.warning(f"Error deleting channel summary: {str(e)}")
        
        # Delete from PostgreSQL if pool is available
        if db.pg_pool:
            try:
                with db.pg_pool.connection() as conn:
                    with conn.cursor() as cur:
                        # Delete from channel embeddings table
                        from app.config import settings
                        cur.execute(
                            f"DELETE FROM {settings.embeddings_table} WHERE channel_id = %s",
                            (youtube_channel_id,)
                        )
                        deleted_rows = cur.rowcount
                        conn.commit()
                        
                        if deleted_rows > 0:
                            logger.info(f"Deleted channel {youtube_channel_id} from PostgreSQL table {settings.embeddings_table} ({deleted_rows} rows)")
                        else:
                            logger.info(f"Channel {youtube_channel_id} not found in PostgreSQL table {settings.embeddings_table}")
            except Exception as e:
                logger.error(f"Error deleting channel from PostgreSQL: {str(e)}")
                # Don't raise exception, as MongoDB deletion was successful
        else:
            logger.warning("PostgreSQL pool not available, skipped PostgreSQL deletion")
        
        return {"message": "Channel deleted successfully from all databases"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting channel {channel_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete channel"
        )


# ==================== STATS ENDPOINT ====================

@router.get("/stats", response_model=StatsResponse)
async def get_admin_stats(
    current_user: User = Depends(get_current_admin_user)
):
    """Get admin dashboard statistics (Admin only)"""
    try:
        # User stats
        total_users = await User.find_all().count()
        total_brands = await User.find({"role": UserRole.BRAND}).count()
        total_admins = await User.find({"role": UserRole.ADMIN}).count()
        active_users = await User.find({"is_active": True}).count()
        inactive_users = await User.find({"is_active": False}).count()
        
        # Channel stats
        total_channels = await Channel.find_all().count()
        
        return StatsResponse(
            total_users=total_users,
            total_brands=total_brands,
            total_admins=total_admins,
            active_users=active_users,
            inactive_users=inactive_users,
            total_channels=total_channels
        )
        
    except Exception as e:
        logger.error(f"Error fetching admin stats: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch statistics"
        )


# Workflow History endpoints
class WorkflowHistoryResponse(BaseModel):
    id: str
    workflow_name: str
    run_timestamp_utc: datetime
    status: str
    message: str


class WorkflowHistoryListResponse(BaseModel):
    workflows: List[WorkflowHistoryResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


@router.get("/workflows", response_model=WorkflowHistoryListResponse)
async def get_workflow_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    status_filter: Optional[str] = Query(None),
    workflow_name_filter: Optional[str] = Query(None),
    current_user: User = Depends(get_current_admin_user)
):
    """Get workflow history with pagination and filtering (Admin only)"""
    try:
        from app.models.workflow import WorkflowHistory
        
        # Build query filter
        query_filter = {}
        if status_filter:
            query_filter["status"] = status_filter
        if workflow_name_filter:
            query_filter["workflow_name"] = {"$regex": workflow_name_filter, "$options": "i"}
        
        # Get total count
        total = await WorkflowHistory.find(query_filter).count()
        
        # Calculate pagination
        skip = (page - 1) * page_size
        total_pages = (total + page_size - 1) // page_size
        
        # Fetch workflows - sorted by run_timestamp_utc descending (most recent first)
        workflows = await WorkflowHistory.find(query_filter).sort([
            ("run_timestamp_utc", -1)
        ]).skip(skip).limit(page_size).to_list()
        
        # Convert to response models
        workflow_responses = [
            WorkflowHistoryResponse(
                id=str(workflow.id),
                workflow_name=workflow.workflow_name,
                run_timestamp_utc=workflow.run_timestamp_utc,
                status=workflow.status,
                message=workflow.message
            )
            for workflow in workflows
        ]
        
        return WorkflowHistoryListResponse(
            workflows=workflow_responses,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )
        
    except Exception as e:
        logger.error(f"Error fetching workflow history: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch workflow history"
        )

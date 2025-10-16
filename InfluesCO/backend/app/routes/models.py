from fastapi import APIRouter, HTTPException, status, Depends
import logging

from app.services.model_management_service import ModelManagementService
from app.models.model_management import (
    ActivateModelRequest, 
    ActivateModelResponse, 
    ActiveModelResponse
)
from app.dependencies import get_current_user  # Your existing auth dependency
from app.models.user import User

router = APIRouter(prefix="/api/models", tags=["models"])
logger = logging.getLogger(__name__)

@router.put("/kmeans/active", response_model=ActivateModelResponse)
async def set_active_kmeans_model(
    request: ActivateModelRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Sets the specified K-Means model as the active version in the system configuration.
    Requires authentication to ensure only authorized users can change the active model.
    """
    try:
        logger.info(f"User {current_user.email} requesting to set active model to: {request.model_path}")
        
        # Validate the model path
        if not request.model_path or not request.model_path.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Model path cannot be empty"
            )
        
        # Set the active model
        success = await ModelManagementService.set_active_kmeans_model(request)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update active model"
            )
        
        logger.info(f"Successfully updated active model to: {request.model_path}")
        return ActivateModelResponse(
            message="Active model updated successfully",
            active_model_path=request.model_path
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in set_active_kmeans_model: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )

@router.get("/kmeans/active", response_model=ActiveModelResponse)
async def get_active_kmeans_model(
    current_user: User = Depends(get_current_user)
):
    """
    Gets the currently active K-Means model path.
    Useful for other parts of the application that need to know which model is active.
    """
    try:
        logger.info(f"User {current_user.email} requesting active model information")
        
        active_model_path = await ModelManagementService.get_active_kmeans_model()
        
        if not active_model_path:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No active model configured"
            )
        
        return ActiveModelResponse(active_model_path=active_model_path)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_active_kmeans_model: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )
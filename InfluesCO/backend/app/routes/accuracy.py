from fastapi import APIRouter, HTTPException, status, Depends
import logging

from app.services.accuracy_service import AccuracyService
from app.models.accuracy import OverallAccuracy
from app.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api/accuracy", tags=["accuracy"])
logger = logging.getLogger(__name__)

@router.get("/overall", response_model=OverallAccuracy)
async def get_overall_accuracy(current_user: User = Depends(get_current_user)):
    try:
        accuracy = await AccuracyService.get_overall_accuracy()
        
        if accuracy is None:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to retrieve overall accuracy metrics"
            )
        
        return accuracy
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving overall accuracy: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve overall accuracy metrics"
        )

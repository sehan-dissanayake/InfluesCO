from fastapi import APIRouter, HTTPException,status,Depends
from typing import List
import logging
from app.services.experiment_service import ExperimentService
from app.models.experiment import KMeansRun
from app.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api/experiments", tags=["experiments"])
logging = logging.getLogger(__name__)

@router.get("/kmeans-runs", response_model=List[KMeansRun])
async def get_kmeans_training_runs(current_user: User = Depends(get_current_user)):
    try:
        runs = await ExperimentService.get_kmeans_training_runs()
        return runs
    except Exception as e:
        logging.error(f"Error retrieving K-means runs: {str(e)}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to retrieve K-means runs")
    

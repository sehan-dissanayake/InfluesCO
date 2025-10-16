from datetime import datetime
from typing import Optional
from pydantic import BaseModel

class KMeansRun(BaseModel):
    """Response model for K-means experiment runs with model path"""
    run_uuid: str
    start_time: datetime
    status: str
    k_value: Optional[int] = None  # Optional for robustness in case run fails
    silhouette_score: Optional[float] = None  # Optional for robustness in case run fails
    model_path: str  # The constructed model path based on training date  

    class Config:
        from_attributes = True


from pydantic import BaseModel, Field
from typing import Optional

class ActivateModelRequest(BaseModel):
    """Request model for activating a K-means model"""
    model_path: str = Field(..., description="Path to the K-means model file")
    
    class Config:
        json_schema_extra = {
            "example": {
                "model_path": "Pipelines/models/kmeans_model_2025-10-14.joblib"
            }
        }

class ActivateModelResponse(BaseModel):
    """Response model for model activation"""
    message: str
    active_model_path: str

class ActiveModelResponse(BaseModel):
    """Response model for getting active model"""
    active_model_path: str
    
    class Config:
        from_attributes = True
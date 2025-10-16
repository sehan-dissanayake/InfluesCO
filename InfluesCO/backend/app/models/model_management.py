from pydantic import BaseModel
from typing import Optional

class ActivateModelRequest(BaseModel):
    """Request model for activating a K-means model"""
    model_path: str

class ActivateModelResponse(BaseModel):
    """Response model for model activation"""
    message: str
    active_model_path: str

class ActiveModelResponse(BaseModel):
    """Response model for getting active model"""
    active_model_path: str
    
    class Config:
        from_attributes = True
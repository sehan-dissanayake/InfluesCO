from pydantic import BaseModel, Field

class OverallAccuracy(BaseModel):
    """Model for overall prediction accuracy metrics"""
    subscriber_mape: float = Field(..., description="Average MAPE for subscriber predictions (percentage)")
    subscriber_mae: float = Field(..., description="Average MAE for subscriber predictions")
    view_mape: float = Field(..., description="Average MAPE for view predictions (percentage)")
    view_mae: float = Field(..., description="Average MAE for view predictions")
    total_channels: int = Field(..., description="Total number of channels with accuracy metrics")
    
    class Config:
        json_schema_extra = {
            "example": {
                "subscriber_mape": 2.15,
                "subscriber_mae": 175.50,
                "view_mape": 3.40,
                "view_mae": 2100.25,
                "total_channels": 150
            }
        }

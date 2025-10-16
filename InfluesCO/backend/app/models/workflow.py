from beanie import Document, PydanticObjectId
from pydantic import Field
from datetime import datetime
from typing import Optional


class WorkflowHistory(Document):
    id: Optional[PydanticObjectId] = Field(default=None, alias="_id")
    workflow_name: str
    run_timestamp_utc: datetime
    status: str  # SUCCESS, FAILED, RUNNING, etc.
    message: str
    
    class Settings:
        name = "workflow_history"

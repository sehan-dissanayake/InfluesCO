from beanie import Document
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from bson import ObjectId


class SavedSearch(Document):
    user_id: str = Field(..., description="ID of the user who saved the search")
    search_name: str = Field(..., min_length=1, max_length=100, description="User-defined name for the search")
    brand_description: str = Field(..., min_length=20, description="The brand description used for the search")
    search_results: List[Dict[str, Any]] = Field(default=[], description="The search results from the API")
    search_params: Dict[str, Any] = Field(default={}, description="Additional search parameters (top_k, strategy, etc.)")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "saved_searches"
        indexes = [
            "user_id",
            "created_at",
            ("user_id", "created_at"),  # Compound index for user's searches ordered by date
        ]

    def dict(self, **kwargs):
        d = super().dict(**kwargs)
        # Convert ObjectId to string for JSON serialization
        if 'id' in d and isinstance(d['id'], ObjectId):
            d['id'] = str(d['id'])
        return d


# Pydantic models for API requests/responses
class SavedSearchCreate(BaseModel):
    search_name: str = Field(..., min_length=1, max_length=100)
    brand_description: str = Field(..., min_length=20)
    search_results: List[Dict[str, Any]] = Field(default=[])
    search_params: Dict[str, Any] = Field(default={})


class SavedSearchUpdate(BaseModel):
    search_name: Optional[str] = Field(None, min_length=1, max_length=100)
    brand_description: Optional[str] = Field(None, min_length=20)
    search_results: Optional[List[Dict[str, Any]]] = None
    search_params: Optional[Dict[str, Any]] = None


class SavedSearchResponse(BaseModel):
    id: str
    user_id: str
    search_name: str
    brand_description: str
    search_results: List[Dict[str, Any]]
    search_params: Dict[str, Any]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class SavedSearchListResponse(BaseModel):
    searches: List[SavedSearchResponse]
    total: int
    page: int
    page_size: int

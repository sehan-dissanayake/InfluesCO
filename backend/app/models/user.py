from beanie import Document
from pydantic import BaseModel, EmailStr, Field
from enum import Enum
from typing import Optional
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class UserRole(str, Enum):
    BRAND = "brand"
    ADMIN = "admin"

class UserBase(Document):
    email: EmailStr = Field(..., unique=True, index=True)
    full_name: str
    role: UserRole
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "users"
        indexes = [
            "email",
            "role"
        ]
    
    class Config:
        schema_extra = {
            "example": {
                "email": "user@example.com",
                "full_name": "John Doe",
                "role": "brand",
                "is_active": True
            }
        }

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: UserRole = UserRole.BRAND
    
    class Config:
        schema_extra = {
            "example": {
                "email": "user@example.com",
                "password": "secretpassword",
                "full_name": "John Doe",
                "role": "brand"
            }
        }

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    is_active: Optional[bool] = None
    
    class Config:
        schema_extra = {
            "example": {
                "full_name": "John Smith",
                "is_active": True
            }
        }

class UserInDB(UserBase):
    hashed_password: str

class UserOut(BaseModel):
    id: str
    email: EmailStr
    full_name: str
    role: UserRole
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True
        schema_extra = {
            "example": {
                "id": "507f1f77bcf86cd799439011",
                "email": "user@example.com",
                "full_name": "John Doe",
                "role": "brand",
                "is_active": True,
                "created_at": "2023-01-01T00:00:00",
                "updated_at": "2023-01-01T00:00:00"
            }
        }
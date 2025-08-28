from beanie import Document
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from enum import Enum
from typing import Optional
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class UserRole(str, Enum):
    BRAND = "brand"
    ADMIN = "admin"

class UserBase(BaseModel):
    email: EmailStr = Field(..., unique=True, index=True)
    full_name: str
    role: UserRole
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "email": "user@example.com",
                "full_name": "John Doe",
                "role": "brand",
                "is_active": True
            }
        }
    )

class User(Document, UserBase):
    hashed_password: str
    
    class Settings:
        name = "users"
        indexes = [
            "email",
            "role"
        ]

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: UserRole = UserRole.BRAND
    
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "email": "user@example.com",
                "password": "secretpassword",
                "full_name": "John Doe",
                "role": "brand"
            }
        }
    )

class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: UserRole
    
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "email": "user@example.com",
                "password": "secretpassword",
                "role": "brand"
            }
        }
    )

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    is_active: Optional[bool] = None
    
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "full_name": "John Smith",
                "is_active": True
            }
        }
    )

# Alias for backwards compatibility (remove this when updating imports)
class UserInDB(User):
    pass

class UserOut(BaseModel):
    id: str
    email: EmailStr
    full_name: str
    role: UserRole
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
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
    )
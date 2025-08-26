from app.models.user import UserCreate, UserInDB, UserRole
from app.core.security import get_password_hash, verify_password, create_access_token, create_refresh_token
from app.core.database import db
from fastapi import HTTPException, status
from datetime import timedelta
from typing import Optional

async def create_user(user_data: UserCreate) -> UserInDB:
    # Check if user already exists
    existing_user = await db.client["influesco"]["users"].find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists"
        )
    
    # Hash password
    hashed_password = get_password_hash(user_data.password)
    
    # Create user document
    user_doc = {
        "email": user_data.email,
        "full_name": user_data.full_name,
        "role": user_data.role,
        "hashed_password": hashed_password,
        "is_active": True
    }
    
    # Insert user into database
    result = await db.client["influesco"]["users"].insert_one(user_doc)
    user_doc["_id"] = str(result.inserted_id)
    
    return UserInDB(**user_doc)

async def authenticate_user(email: str, password: str) -> Optional[UserInDB]:
    user_doc = await db.client["influesco"]["users"].find_one({"email": email})
    if not user_doc:
        return None
    
    if not verify_password(password, user_doc["hashed_password"]):
        return None
    
    return UserInDB(**user_doc)

async def create_tokens(user_id: str, email: str, role: str):
    access_token_expires = timedelta(minutes=30)
    access_token = create_access_token(
        data={"sub": user_id, "email": email, "role": role}, 
        expires_delta=access_token_expires
    )
    
    refresh_token = create_refresh_token(
        data={"sub": user_id, "email": email, "role": role}
    )
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }
from google.oauth2 import id_token
from google.auth.transport import requests
from app.core.config import settings
from app.models.user import UserCreate, UserRole
from app.services.auth_service import create_user
from app.core.database import db
from fastapi import HTTPException, status
import logging

logger = logging.getLogger(__name__)

async def verify_google_token(token: str):
    try:
        # Verify the token
        logger.info("Verifying Google token")
        idinfo = id_token.verify_oauth2_token(token, requests.Request(), settings.GOOGLE_CLIENT_ID)
        
        # Check if the token is valid
        if idinfo['iss'] not in ['accounts.google.com', 'https://accounts.google.com']:
            logger.warning("Invalid Google token issuer")
            raise ValueError('Wrong issuer.')
            
        logger.info(f"Google token verified for user: {idinfo.get('email')}")
        return idinfo
    except ValueError as e:
        # Invalid token
        logger.error(f"Invalid Google token: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Google token"
        )
    except Exception as e:
        logger.error(f"Error verifying Google token: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error verifying Google token"
        )

async def create_or_get_google_user(google_user_info: dict):
    email = google_user_info.get('email')
    full_name = google_user_info.get('name', '')
    
    logger.info(f"Processing Google user: {email}")
    
    try:
        # Check if user already exists
        existing_user = await db.client["influesco"]["users"].find_one({"email": email})
        
        if existing_user:
            # User exists, return the user
            logger.info(f"Existing Google user found: {email}")
            return existing_user
        
        # User doesn't exist, create a new one with brand role by default
        logger.info(f"Creating new Google user: {email}")
        user_data = UserCreate(
            email=email,
            password="google_oauth",  # Placeholder, not used for Google OAuth
            full_name=full_name,
            role=UserRole.BRAND
        )
        
        user = await create_user(user_data)
        logger.info(f"Google user created successfully: {email}")
        return user
    except Exception as e:
        logger.error(f"Error processing Google user {email}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error processing Google user"
        )
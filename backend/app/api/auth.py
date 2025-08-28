from fastapi import APIRouter, HTTPException, status, Response, Request
from fastapi.responses import JSONResponse
from app.models.user import UserCreate, UserOut, UserRole, LoginRequest
from app.services.auth_service import create_user, authenticate_user, create_tokens
from app.services.google_oauth import verify_google_token, create_or_get_google_user
from app.core.security import verify_token
from app.core.config import settings
from datetime import timedelta
import json
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
async def register_user(user_data: UserCreate):
    logger.info(f"Registering user with email: {user_data.email}")
    
    # Only allow brand users to register publicly
    if user_data.role != UserRole.BRAND:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only brand users can register"
        )
    
    try:
        user = await create_user(user_data)
        logger.info(f"User registered successfully: {user.email}")
        return UserOut(
            id=str(user.id),
            email=user.email,
            full_name=user.full_name,
            role=user.role,
            is_active=user.is_active,
            created_at=user.created_at,
            updated_at=user.updated_at
        )
    except HTTPException as e:
        logger.error(f"Registration failed for {user_data.email}: {e.detail}")
        raise
    except Exception as e:
        logger.error(f"Unexpected error during registration for {user_data.email}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred during registration"
        )

@router.post("/login")
async def login_user(response: Response, login_data: LoginRequest):
    logger.info(f"Login attempt for user: {login_data.email} with role: {login_data.role}")
    
    user = await authenticate_user(login_data.email, login_data.password)
    if not user or not user.is_active:
        logger.warning(f"Invalid login attempt for user: {login_data.email}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )
    
    # Check if user has the correct role
    if user.role != login_data.role:
        logger.warning(f"Role mismatch for user: {login_data.email}. Expected: {login_data.role}, Actual: {user.role}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User does not have the required role"
        )
    
    tokens = await create_tokens(str(user.id), user.email, user.role.value)
    
    # Set HTTP-only cookies
    response.set_cookie(
        key="access_token",
        value=tokens["access_token"],
        httponly=True,
        secure=True,
        samesite="none",
        max_age=1800  # 30 minutes
    )
    
    response.set_cookie(
        key="refresh_token",
        value=tokens["refresh_token"],
        httponly=True,
        secure=True,
        samesite="none",
        max_age=604800  # 7 days
    )
    
    logger.info(f"User {login_data.email} logged in successfully")
    return {
        "access_token": tokens["access_token"],
        "token_type": tokens["token_type"],
        "user": {
            "id": str(user.id),
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "is_active": user.is_active
        }
    }

@router.post("/google-login")
async def google_login(response: Response, token: str):
    logger.info("Google login attempt")
    
    try:
        # Verify Google token
        google_user_info = await verify_google_token(token)
        logger.info(f"Google token verified for user: {google_user_info.get('email')}")
        
        # Create or get user
        user = await create_or_get_google_user(google_user_info)
        logger.info(f"Google user processed: {user.email}")
        
        # Create tokens
        tokens = await create_tokens(str(user.id), user.email, user.role.value)
        
        # Set HTTP-only cookies
        response.set_cookie(
            key="access_token",
            value=tokens["access_token"],
            httponly=True,
            secure=True,
            samesite="none",
            max_age=1800  # 30 minutes
        )
        
        response.set_cookie(
            key="refresh_token",
            value=tokens["refresh_token"],
            httponly=True,
            secure=True,
            samesite="none",
            max_age=604800  # 7 days
        )
        
        logger.info(f"Google user {user.email} logged in successfully")
        return {
            "access_token": tokens["access_token"],
            "token_type": tokens["token_type"],
            "user": {
                "id": str(user.id),
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role,
                "is_active": user.is_active
            }
        }
    except HTTPException as e:
        logger.error(f"Google login failed: {e.detail}")
        raise
    except Exception as e:
        logger.error(f"Unexpected error during Google login: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred during Google login"
        )

@router.post("/refresh")
async def refresh_token(request: Request, response: Response):
    logger.info("Token refresh attempt")
    
    refresh_token = request.cookies.get("refresh_token")
    if not refresh_token:
        logger.warning("Refresh token not found in cookies")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token not found"
        )
    
    payload = verify_token(refresh_token)
    if not payload:
        logger.warning("Invalid refresh token")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )
    
    # Create new tokens
    tokens = await create_tokens(payload["sub"], payload["email"], payload["role"])
    
    # Set new HTTP-only cookies
    response.set_cookie(
        key="access_token",
        value=tokens["access_token"],
        httponly=True,
        secure=True,
        samesite="none",
        max_age=1800  # 30 minutes
    )
    
    response.set_cookie(
        key="refresh_token",
        value=tokens["refresh_token"],
        httponly=True,
        secure=True,
        samesite="none",
        max_age=604800  # 7 days
    )
    
    logger.info(f"Tokens refreshed for user: {payload['email']}")
    return {
        "access_token": tokens["access_token"],
        "token_type": tokens["token_type"]
    }

@router.post("/logout")
async def logout_user(response: Response):
    logger.info("Logout attempt")
    
    response.delete_cookie("access_token")
    response.delete_cookie("refresh_token")
    
    logger.info("User logged out successfully")
    return {"message": "Successfully logged out"}

@router.get("/me")
async def get_current_user(request: Request):
    # Get token from cookies
    token = request.cookies.get("access_token")
    if not token:
        # Try to get token from Authorization header
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header[7:]  # Remove "Bearer " prefix
    
    if not token:
        logger.warning("Not authenticated - no token found")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    # Verify token
    payload = verify_token(token)
    if not payload:
        logger.warning("Invalid token")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )
    
    logger.info(f"Current user retrieved: {payload.get('email')}")
    return {
        "id": payload.get("sub"),
        "email": payload.get("email"),
        "role": payload.get("role")
    }
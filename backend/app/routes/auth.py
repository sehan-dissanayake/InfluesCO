from fastapi import APIRouter, HTTPException, status, Depends, Query
from fastapi.responses import RedirectResponse
from typing import Optional

from app.models.user import UserCreate, UserLogin, UserResponse, Token
from app.services.auth_service import AuthService
from app.services.google_oauth_service import google_oauth_service
from app.dependencies import get_current_user, get_current_brand_user, get_current_admin_user

router = APIRouter(prefix="/auth", tags=["authentication"])


def user_to_response(user) -> UserResponse:
    """Convert User model to UserResponse safely"""
    return UserResponse(
        id=str(user.id),
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        is_active=user.is_active,
        is_verified=user.is_verified,
        profile_image=user.profile_image,
        created_at=user.created_at
    )


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register_brand_user(user_data: UserCreate):
    """Register a new brand user"""
    try:
        # Create user with brand role
        user = await AuthService.create_user(
            email=user_data.email,
            password=user_data.password,
            full_name=user_data.full_name,
            role="brand"
        )
        
        # Create access token
        access_token = await AuthService.create_user_token(user)
        
        # Convert user to response model
        user_response = user_to_response(user)
        
        return Token(access_token=access_token, user=user_response)
        
    except HTTPException:
        raise
    except Exception as e:
        # Log the actual error for debugging
        print(f"Registration error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Registration failed: {str(e)}"
        )


@router.post("/login/brand", response_model=Token)
async def login_brand(user_credentials: UserLogin):
    """Brand user login"""
    user = await AuthService.authenticate_user(user_credentials.email, user_credentials.password)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    if user.role != "brand":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Brand login required"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )
    
    access_token = await AuthService.create_user_token(user)
    
    user_response = user_to_response(user)
    
    return Token(access_token=access_token, user=user_response)


@router.post("/login/admin", response_model=Token)
async def login_admin(user_credentials: UserLogin):
    """Admin user login"""
    user = await AuthService.authenticate_user(user_credentials.email, user_credentials.password)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    if user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin login required"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )
    
    access_token = await AuthService.create_user_token(user)
    
    user_response = user_to_response(user)
    
    return Token(access_token=access_token, user=user_response)


@router.get("/google/login")
async def google_login(redirect_uri: Optional[str] = Query(None)):
    """Initiate Google OAuth login for brands"""
    if not redirect_uri:
        redirect_uri = google_oauth_service.google.client_kwargs.get('redirect_uri', 'http://localhost:8000/auth/google/callback')
    
    login_url = google_oauth_service.get_login_url(redirect_uri)
    return {"login_url": login_url}


@router.get("/google/callback")
async def google_callback(code: str = Query(...), error: Optional[str] = Query(None)):
    """Handle Google OAuth callback for brands"""
    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Google OAuth error: {error}"
        )
    
    try:
        # Get user info from Google
        google_user_info = await google_oauth_service.get_user_info(code)
        
        # Create or get user
        user = await AuthService.create_or_get_google_user(google_user_info)
        
        # Create access token
        access_token = await AuthService.create_user_token(user)
        
        # Redirect to frontend with token (modify URL as needed)
        # In a real app, you might want to redirect to frontend with token as a query param
        # or set it as a cookie, depending on your frontend architecture
        return {
            "message": "Login successful",
            "access_token": access_token,
            "user": {
                "id": str(user.id),
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role,
                "profile_image": user.profile_image
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Google OAuth processing failed"
        )


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user = Depends(get_current_user)):
    """Get current user information"""
    return user_to_response(current_user)


@router.post("/logout")
async def logout(current_user = Depends(get_current_user)):
    """Logout current user"""
    # In JWT-based auth, logout is typically handled client-side by removing the token
    # Server-side logout could involve token blacklisting if needed
    return {"message": "Logged out successfully"}


# Protected routes examples
@router.get("/brand/profile", response_model=UserResponse)
async def get_brand_profile(current_user = Depends(get_current_brand_user)):
    """Get brand user profile (brand users only)"""
    return user_to_response(current_user)


@router.get("/admin/profile", response_model=UserResponse)
async def get_admin_profile(current_user = Depends(get_current_admin_user)):
    """Get admin user profile (admin users only)"""
    return user_to_response(current_user)

from fastapi import Request, HTTPException, status
from app.core.security import verify_token
from app.models.user import UserRole
from typing import Optional
import logging

logger = logging.getLogger(__name__)

async def verify_token_and_role(request: Request, required_role: Optional[UserRole] = None):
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
    
    # Check role if required
    if required_role and payload.get("role") != required_role.value:
        logger.warning(f"Insufficient permissions. Required: {required_role.value}, Actual: {payload.get('role')}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    
    logger.info(f"Token verified for user: {payload.get('email')}")
    return payload

def require_role(required_role: UserRole):
    """
    Dependency to require a specific role for accessing an endpoint
    """
    async def role_checker(request: Request):
        return await verify_token_and_role(request, required_role)
    
    return role_checker

def require_authentication():
    """
    Dependency to require authentication for accessing an endpoint
    """
    async def auth_checker(request: Request):
        return await verify_token_and_role(request)
    
    return auth_checker
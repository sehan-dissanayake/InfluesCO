from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import HTTPException, status
from beanie import PydanticObjectId

from app.config import settings
from app.models.user import User, TokenData

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto", bcrypt__rounds=12)


class AuthService:
    
    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        """Verify a password against its hash"""
        return pwd_context.verify(plain_password, hashed_password)
    
    @staticmethod
    def get_password_hash(password: str) -> str:
        """Hash a password"""
        return pwd_context.hash(password)
    
    @staticmethod
    def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
        """Create JWT access token"""
        to_encode = data.copy()
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=settings.access_token_expire_minutes)
        
        to_encode.update({"exp": expire})
        encoded_jwt = jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)
        return encoded_jwt
    
    @staticmethod
    async def verify_token(token: str) -> TokenData:
        """Verify JWT token and return token data"""
        credentials_exception = HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
        try:
            payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
            email: str = payload.get("sub")
            user_id: str = payload.get("user_id")
            role: str = payload.get("role")
            
            if email is None:
                raise credentials_exception
                
            token_data = TokenData(email=email, user_id=user_id, role=role)
            return token_data
            
        except JWTError:
            raise credentials_exception
    
    @staticmethod
    async def authenticate_user(email: str, password: str) -> Optional[User]:
        """Authenticate user with email and password"""
        user = await User.find_one(User.email == email)
        if not user:
            return None
        if not user.password_hash:
            return None
        if not AuthService.verify_password(password, user.password_hash):
            return None
        return user
    
    @staticmethod
    async def create_user_token(user: User) -> str:
        """Create access token for authenticated user"""
        access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
        access_token = AuthService.create_access_token(
            data={
                "sub": user.email,
                "user_id": str(user.id),
                "role": user.role
            },
            expires_delta=access_token_expires
        )
        return access_token
    
    @staticmethod
    async def get_user_by_email(email: str) -> Optional[User]:
        """Get user by email"""
        return await User.find_one(User.email == email)
    
    @staticmethod
    async def get_user_by_id(user_id: str) -> Optional[User]:
        """Get user by ID"""
        try:
            return await User.get(PydanticObjectId(user_id))
        except:
            return None
    
    @staticmethod
    async def create_user(email: str, password: str, full_name: str, role: str = "brand") -> User:
        """Create a new user"""
        # Check if user already exists
        existing_user = await AuthService.get_user_by_email(email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        # Create new user
        hashed_password = AuthService.get_password_hash(password)
        user = User(
            email=email,
            password_hash=hashed_password,
            full_name=full_name,
            role=role
        )
        
        await user.insert()
        return user
    
    @staticmethod
    async def create_or_get_google_user(google_user_info: dict) -> User:
        """Create or get user from Google OAuth info"""
        # Check if user exists by Google ID
        user = await User.find_one(User.google_id == google_user_info["id"])
        if user:
            return user
        
        # Check if user exists by email
        user = await User.find_one(User.email == google_user_info["email"])
        if user:
            # Link Google account to existing user
            user.google_id = google_user_info["id"]
            user.is_verified = True
            user.profile_image = google_user_info.get("picture")
            await user.save()
            return user
        
        # Create new user from Google info
        user = User(
            email=google_user_info["email"],
            full_name=google_user_info["name"],
            google_id=google_user_info["id"],
            is_verified=True,
            profile_image=google_user_info.get("picture"),
            role="brand"  # Google OAuth is only for brands
        )
        
        await user.insert()
        return user

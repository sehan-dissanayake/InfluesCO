import httpx
from authlib.integrations.starlette_client import OAuth
from fastapi import HTTPException, status
from urllib.parse import quote

from app.config import settings


class GoogleOAuthService:
    def __init__(self):
        self.oauth = OAuth()
        self.google = self.oauth.register(
            name='google',
            client_id=settings.google_client_id,
            client_secret=settings.google_client_secret,
            server_metadata_url='https://accounts.google.com/.well-known/openid_configuration',
            client_kwargs={
                'scope': 'openid email profile'
            }
        )
    
    def get_login_url(self, redirect_uri: str) -> str:
        """Get Google OAuth login URL"""
        encoded_redirect_uri = quote(redirect_uri, safe=':/')
        return f"https://accounts.google.com/o/oauth2/auth?client_id={settings.google_client_id}&redirect_uri={encoded_redirect_uri}&scope=openid%20profile%20email&response_type=code&access_type=offline"
    
    async def get_user_info(self, authorization_code: str) -> dict:
        """Exchange authorization code for user info"""
        try:
            # Exchange code for token
            token_url = "https://oauth2.googleapis.com/token"
            token_data = {
                "client_id": settings.google_client_id,
                "client_secret": settings.google_client_secret,
                "code": authorization_code,
                "grant_type": "authorization_code",
                "redirect_uri": settings.google_redirect_uri,
            }
            
            async with httpx.AsyncClient() as client:
                token_response = await client.post(token_url, data=token_data)
                token_response.raise_for_status()
                token_json = token_response.json()
                
                access_token = token_json.get("access_token")
                if not access_token:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Failed to get access token from Google"
                    )
                
                # Get user info
                userinfo_url = f"https://www.googleapis.com/oauth2/v2/userinfo?access_token={access_token}"
                userinfo_response = await client.get(userinfo_url)
                userinfo_response.raise_for_status()
                
                return userinfo_response.json()
                
        except httpx.HTTPStatusError as e:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Google OAuth error: {e.response.text}"
            )
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"OAuth processing error: {str(e)}"
            )


# Global instance
google_oauth_service = GoogleOAuthService()

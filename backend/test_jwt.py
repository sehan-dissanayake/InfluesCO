from app.core.security import create_access_token, create_refresh_token, verify_token
from datetime import timedelta

def test_jwt():
    # Test data
    user_data = {
        "sub": "1234567890",
        "email": "test@example.com",
        "role": "brand"
    }
    
    # Create access token
    access_token = create_access_token(user_data)
    print(f"Access token: {access_token}")
    
    # Create refresh token
    refresh_token = create_refresh_token(user_data)
    print(f"Refresh token: {refresh_token}")
    
    # Verify access token
    access_payload = verify_token(access_token)
    print(f"Access token payload: {access_payload}")
    
    # Verify refresh token
    refresh_payload = verify_token(refresh_token)
    print(f"Refresh token payload: {refresh_payload}")

if __name__ == "__main__":
    test_jwt()
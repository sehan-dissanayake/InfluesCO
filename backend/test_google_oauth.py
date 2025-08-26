import asyncio
import httpx

async def test_google_oauth():
    async with httpx.AsyncClient(base_url="http://localhost:8000") as client:
        # Test Google login endpoint
        print("Testing Google OAuth login...")
        # Note: This test requires a valid Google OAuth token
        # In a real test, you would obtain a token from Google's OAuth flow
        # For this example, we'll just show the endpoint structure
        
        print("Google OAuth endpoint: POST /api/auth/google-login")
        print("Parameters: token (Google OAuth token)")
        print("Note: A valid Google OAuth token is required for testing")
        
        # Example of how to call the endpoint (uncomment and provide a valid token to test)
        # try:
        #     response = await client.post("/api/auth/google-login", json={"token": "VALID_GOOGLE_TOKEN_HERE"})
        #     print(f"Google OAuth response status: {response.status_code}")
        #     if response.status_code == 200:
        #         print("Google OAuth login successful!")
        #         data = response.json()
        #         print(f"Login data: {data}")
        #     else:
        #         print(f"Google OAuth login failed: {response.text}")
        # except Exception as e:
        #     print(f"Google OAuth error: {e}")

if __name__ == "__main__":
    asyncio.run(test_google_oauth())
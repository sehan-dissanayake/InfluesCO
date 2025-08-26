import asyncio
import httpx
from app.models.user import UserCreate, UserRole

async def test_auth_routes():
    async with httpx.AsyncClient(base_url="http://localhost:8000") as client:
        # Test registration
        print("Testing user registration...")
        user_data = UserCreate(
            email="test@example.com",
            password="testpassword",
            full_name="Test User",
            role=UserRole.BRAND
        )
        
        try:
            response = await client.post("/api/auth/register", json=user_data.dict())
            print(f"Registration response status: {response.status_code}")
            if response.status_code == 201:
                print("Registration successful!")
                user = response.json()
                print(f"Registered user: {user}")
            else:
                print(f"Registration failed: {response.text}")
        except Exception as e:
            print(f"Registration error: {e}")
        
        # Test login
        print("\nTesting user login...")
        try:
            response = await client.post("/api/auth/login", params={
                "email": "test@example.com",
                "password": "testpassword",
                "role": "brand"
            })
            print(f"Login response status: {response.status_code}")
            if response.status_code == 200:
                print("Login successful!")
                data = response.json()
                print(f"Login data: {data}")
            else:
                print(f"Login failed: {response.text}")
        except Exception as e:
            print(f"Login error: {e}")

if __name__ == "__main__":
    asyncio.run(test_auth_routes())
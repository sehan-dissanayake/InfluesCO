import asyncio
import httpx
from app.models.user import UserCreate, UserRole

async def test_brand_auth_flow():
    async with httpx.AsyncClient(base_url="http://localhost:8000", cookies={}) as client:
        print("=== Testing Brand Authentication Flow ===")
        
        # 1. Register a new brand user
        print("\n1. Registering a new brand user...")
        brand_user_data = UserCreate(
            email="brand_test@example.com",
            password="brand_password123",
            full_name="Brand Test User",
            role=UserRole.BRAND
        )
        
        try:
            response = await client.post("/api/auth/register", json=brand_user_data.dict())
            if response.status_code == 201:
                print("✓ Brand user registered successfully")
                brand_user = response.json()
            else:
                print(f"✗ Brand user registration failed: {response.text}")
                return
        except Exception as e:
            print(f"✗ Brand user registration error: {e}")
            return
        
        # 2. Login as brand user
        print("\n2. Logging in as brand user...")
        try:
            response = await client.post("/api/auth/login", params={
                "email": "brand_test@example.com",
                "password": "brand_password123",
                "role": "brand"
            })
            if response.status_code == 200:
                print("✓ Brand user logged in successfully")
                login_data = response.json()
                access_token = login_data["access_token"]
            else:
                print(f"✗ Brand user login failed: {response.text}")
                return
        except Exception as e:
            print(f"✗ Brand user login error: {e}")
            return
        
        # 3. Access protected endpoint with brand user
        print("\n3. Accessing protected endpoint with brand user...")
        try:
            response = await client.get("/api/auth/me", headers={"Authorization": f"Bearer {access_token}"})
            if response.status_code == 200:
                print("✓ Brand user accessed protected endpoint successfully")
                user_data = response.json()
                print(f"  User data: {user_data}")
            else:
                print(f"✗ Brand user access to protected endpoint failed: {response.text}")
        except Exception as e:
            print(f"✗ Brand user access to protected endpoint error: {e}")
        
        # 4. Logout brand user
        print("\n4. Logging out brand user...")
        try:
            response = await client.post("/api/auth/logout")
            if response.status_code == 200:
                print("✓ Brand user logged out successfully")
            else:
                print(f"✗ Brand user logout failed: {response.text}")
        except Exception as e:
            print(f"✗ Brand user logout error: {e}")

async def test_admin_auth_flow():
    async with httpx.AsyncClient(base_url="http://localhost:8000", cookies={}) as client:
        print("\n\n=== Testing Admin Authentication Flow ===")
        
        # Note: Admin users are not publicly registrable, so we'll simulate login only
        print("\n1. Attempting to register admin user (should fail)...")
        admin_user_data = UserCreate(
            email="admin_test@example.com",
            password="admin_password123",
            full_name="Admin Test User",
            role=UserRole.ADMIN
        )
        
        try:
            response = await client.post("/api/auth/register", json=admin_user_data.dict())
            if response.status_code == 400:
                print("✓ Admin user registration correctly failed for public registration")
            else:
                print(f"✗ Admin user registration should have failed but got: {response.status_code}")
        except Exception as e:
            print(f"✗ Admin user registration error: {e}")
        
        # For actual admin testing, we would need to manually create an admin user in the database
        print("\n2. Note: Admin login testing requires pre-existing admin user in database")

async def main():
    await test_brand_auth_flow()
    await test_admin_auth_flow()

if __name__ == "__main__":
    asyncio.run(main())
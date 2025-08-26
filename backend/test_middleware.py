import asyncio
import httpx

async def test_middleware():
    async with httpx.AsyncClient(base_url="http://localhost:8000") as client:
        # Test accessing a protected endpoint without authentication
        print("Testing protected endpoint without authentication...")
        try:
            response = await client.get("/api/protected")
            print(f"Response status: {response.status_code}")
            if response.status_code == 401:
                print("Correctly rejected unauthenticated request")
            else:
                print(f"Unexpected response: {response.text}")
        except Exception as e:
            print(f"Error: {e}")
        
        # Note: To fully test the middleware, we would need to:
        # 1. Register a user
        # 2. Log in to get tokens
        # 3. Access protected endpoints with valid tokens
        # 4. Test role-based access control
        
        print("\nNote: Full middleware testing requires:")
        print("1. User registration")
        print("2. User login to obtain tokens")
        print("3. Accessing protected endpoints with valid tokens")
        print("4. Testing role-based access control")

if __name__ == "__main__":
    asyncio.run(test_middleware())
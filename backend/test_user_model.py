import asyncio
from app.models.user import UserCreate, UserRole
from app.core.database import connect_to_mongo, close_mongo_connection

async def test_user_model():
    try:
        # Connect to MongoDB
        await connect_to_mongo()
        
        # Create a test user
        user_data = UserCreate(
            email="test@example.com",
            password="testpassword",
            full_name="Test User",
            role=UserRole.BRAND
        )
        
        print(f"User data: {user_data}")
        print("User model test completed successfully!")
        
    except Exception as e:
        print(f"User model test failed: {e}")
    finally:
        # Close MongoDB connection
        await close_mongo_connection()

if __name__ == "__main__":
    asyncio.run(test_user_model())
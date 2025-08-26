import asyncio
from app.core.database import connect_to_mongo, close_mongo_connection

async def test_connection():
    try:
        await connect_to_mongo()
        print("MongoDB connection test successful!")
    except Exception as e:
        print(f"MongoDB connection test failed: {e}")
    finally:
        await close_mongo_connection()

if __name__ == "__main__":
    asyncio.run(test_connection())
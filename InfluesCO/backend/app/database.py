from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
import logging

from app.config import settings
from app.models.user import User

logger = logging.getLogger(__name__)


class Database:
    client: AsyncIOMotorClient = None
    
    @classmethod
    async def connect_db(cls):
        """Connect to MongoDB and initialize Beanie"""
        try:
            # Create Motor client
            cls.client = AsyncIOMotorClient(settings.mongodb_url)
            
            # Test the connection
            await cls.client.admin.command('ping')
            logger.info("Connected to MongoDB successfully")
            
            # Initialize Beanie with the User model
            await init_beanie(
                database=cls.client[settings.database_name],
                document_models=[User]
            )
            logger.info("Beanie initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to connect to MongoDB: {e}")
            raise e
    
    @classmethod
    async def close_db(cls):
        """Close database connection"""
        if cls.client:
            cls.client.close()
            logger.info("MongoDB connection closed")


# Database instance
db = Database()

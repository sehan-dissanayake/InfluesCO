from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
import logging

from app.config import settings
from psycopg_pool import ConnectionPool
from app.models.user import User
from app.models.payment import Payment, Subscription
from app.models.channel import Channel, ChannelSummary, ChannelPrediction
from app.models.saved_search import SavedSearch
from app.models.saved_influencer import SavedInfluencer
from app.models.activity_log import ActivityLog
from app.models.workflow import WorkflowHistory

logger = logging.getLogger(__name__)


class Database:
    client: AsyncIOMotorClient = None
    pg_pool: ConnectionPool | None = None
    
    @classmethod
    async def connect_db(cls):
        """Connect to MongoDB and initialize Beanie"""
        try:
            # Create Motor client
            cls.client = AsyncIOMotorClient(settings.mongodb_url)
            
            # Test the connection
            await cls.client.admin.command('ping')
            logger.info("Connected to MongoDB successfully")
            
            # Initialize Beanie with all document models
            await init_beanie(
                database=cls.client[settings.database_name],
                document_models=[User, Payment, Subscription, Channel, ChannelSummary, ChannelPrediction, SavedSearch, SavedInfluencer, ActivityLog, WorkflowHistory]
            )
            logger.info("Beanie initialized successfully")
            
            # Initialize Postgres pool if DSN provided
            postgres_dsn = settings.effective_postgres_dsn
            if postgres_dsn:
                cls.pg_pool = ConnectionPool(
                    postgres_dsn,
                    min_size=1,
                    max_size=10,
                    max_idle=300,  # Close connections idle for 5 minutes
                    max_lifetime=1800,  # Recycle connections after 30 minutes
                    timeout=30,  # Connection acquisition timeout
                    check=ConnectionPool.check_connection,  # Check connection health
                )
                logger.info("Postgres connection pool initialized")
            else:
                logger.warning("POSTGRES_DSN not set; Postgres features disabled")

        except Exception as e:
            logger.error(f"Failed to connect to MongoDB: {e}")
            raise e
    
    @classmethod
    async def close_db(cls):
        """Close database connection"""
        if cls.client:
            cls.client.close()
            logger.info("MongoDB connection closed")
        if cls.pg_pool:
            cls.pg_pool.close()
            logger.info("Postgres connection pool closed")


# Database instance
db = Database()

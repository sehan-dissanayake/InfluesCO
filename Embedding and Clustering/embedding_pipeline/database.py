"""
Database management for MongoDB and PostgreSQL.
"""
import logging
from typing import List, Dict, Any, Optional
import psycopg
from pymongo import MongoClient
from config import Config

logger = logging.getLogger(__name__)


class DatabaseManager:
    """Manages connections to MongoDB and PostgreSQL."""
    
    def __init__(self):
        """Initialize database connections."""
        self.mongo_client = None
        self.mongo_db = None
        self.channels_collection = None
        self.pg_conn = None
        
    def connect_mongodb(self):
        """Connect to MongoDB."""
        try:
            logger.info("Connecting to MongoDB...")
            self.mongo_client = MongoClient(Config.MONGO_URI)
            self.mongo_db = self.mongo_client[Config.MONGO_DB]
            self.channels_collection = self.mongo_db[Config.MONGO_COLLECTION]
            
            # Test connection
            self.mongo_client.server_info()
            logger.info("Successfully connected to MongoDB")
            
        except Exception as e:
            logger.error(f"Failed to connect to MongoDB: {e}")
            raise
    
    def connect_postgresql(self):
        """Connect to PostgreSQL."""
        try:
            logger.info("Connecting to PostgreSQL...")
            self.pg_conn = psycopg.connect(Config.POSTGRE_URI)
            logger.info("Successfully connected to PostgreSQL")
            
        except Exception as e:
            logger.error(f"Failed to connect to PostgreSQL: {e}")
            raise
    
    def create_embeddings_table(self):
        """Create the channel_embeddings_v6 table if it doesn't exist."""
        try:
            with self.pg_conn.cursor() as cur:
                # Create table
                cur.execute(f"""
                    CREATE TABLE IF NOT EXISTS {Config.EMBEDDING_TABLE} (
                        id SERIAL PRIMARY KEY,
                        channel_id TEXT UNIQUE NOT NULL,
                        embedding VECTOR({Config.EMBEDDING_DIMENSION}),
                        llm_profile TEXT,
                        subscriber_count NUMERIC,
                        view_count NUMERIC,
                        video_count NUMERIC,
                        channel_title TEXT,
                        channel_description TEXT,
                        topic_categories TEXT[],
                        tags TEXT[],
                        videos_analyzed TEXT[],
                        created_at TIMESTAMP DEFAULT NOW(),
                        last_updated TIMESTAMP DEFAULT NOW()
                    );
                """)
                
                # Create index on channel_id for faster lookups
                cur.execute(f"""
                    CREATE INDEX IF NOT EXISTS idx_{Config.EMBEDDING_TABLE}_channel_id 
                    ON {Config.EMBEDDING_TABLE} (channel_id);
                """)
                
                # Create index on embedding for similarity search
                cur.execute(f"""
                    CREATE INDEX IF NOT EXISTS idx_{Config.EMBEDDING_TABLE}_embedding 
                    ON {Config.EMBEDDING_TABLE} 
                    USING ivfflat (embedding vector_cosine_ops)
                    WITH (lists = 100);
                """)
                
                self.pg_conn.commit()
                logger.info(f"Table {Config.EMBEDDING_TABLE} created/verified successfully")
                
        except Exception as e:
            self.pg_conn.rollback()
            logger.error(f"Failed to create embeddings table: {e}")
            raise
    
    def get_all_channel_ids(self) -> List[str]:
        """Get all channel IDs from MongoDB."""
        try:
            channel_ids = [doc['_id'] for doc in self.channels_collection.find({}, {'_id': 1})]
            logger.info(f"Found {len(channel_ids)} channels in MongoDB")
            return channel_ids
            
        except Exception as e:
            logger.error(f"Failed to get channel IDs: {e}")
            raise
    
    def get_channel_by_id(self, channel_id: str) -> Optional[Dict[str, Any]]:
        """
        Get channel document from MongoDB by ID.
        
        Args:
            channel_id: Channel ID
            
        Returns:
            Channel document or None if not found
        """
        try:
            return self.channels_collection.find_one({'_id': channel_id})
        except Exception as e:
            logger.error(f"Failed to get channel {channel_id}: {e}")
            return None
    
    def get_processed_channel_ids(self) -> List[str]:
        """Get list of channel IDs that have already been processed."""
        try:
            with self.pg_conn.cursor() as cur:
                cur.execute(f"SELECT channel_id FROM {Config.EMBEDDING_TABLE}")
                processed_ids = [row[0] for row in cur.fetchall()]
                logger.info(f"Found {len(processed_ids)} already processed channels")
                return processed_ids
                
        except Exception as e:
            logger.error(f"Failed to get processed channel IDs: {e}")
            return []
    
    def insert_embedding(
        self,
        channel_id: str,
        embedding: List[float],
        llm_profile: str,
        numeric_features: Dict[str, float],
        metadata: Dict[str, Any]
    ) -> bool:
        """
        Insert or update channel embedding in PostgreSQL.
        
        Args:
            channel_id: Channel ID
            embedding: Embedding vector
            llm_profile: LLM-generated profile text
            numeric_features: Dictionary with subscriber_count, view_count, video_count
            metadata: Dictionary with channel metadata
            
        Returns:
            True if successful, False otherwise
        """
        try:
            with self.pg_conn.cursor() as cur:
                cur.execute(f"""
                    INSERT INTO {Config.EMBEDDING_TABLE} (
                        channel_id, embedding, llm_profile,
                        subscriber_count, view_count, video_count,
                        channel_title, channel_description,
                        topic_categories, tags, videos_analyzed
                    ) VALUES (
                        %(channel_id)s, %(embedding)s::vector, %(llm_profile)s,
                        %(subscriber_count)s, %(view_count)s, %(video_count)s,
                        %(channel_title)s, %(channel_description)s,
                        %(topic_categories)s, %(tags)s, %(videos_analyzed)s
                    )
                    ON CONFLICT (channel_id) DO UPDATE SET
                        embedding = EXCLUDED.embedding,
                        llm_profile = EXCLUDED.llm_profile,
                        subscriber_count = EXCLUDED.subscriber_count,
                        view_count = EXCLUDED.view_count,
                        video_count = EXCLUDED.video_count,
                        channel_title = EXCLUDED.channel_title,
                        channel_description = EXCLUDED.channel_description,
                        topic_categories = EXCLUDED.topic_categories,
                        tags = EXCLUDED.tags,
                        videos_analyzed = EXCLUDED.videos_analyzed,
                        last_updated = NOW();
                """, {
                    'channel_id': channel_id,
                    'embedding': embedding,
                    'llm_profile': llm_profile,
                    'subscriber_count': numeric_features['subscriber_count'],
                    'view_count': numeric_features['view_count'],
                    'video_count': numeric_features['video_count'],
                    'channel_title': metadata['channel_title'],
                    'channel_description': metadata['channel_description'],
                    'topic_categories': metadata['topic_categories'],
                    'tags': metadata['tags'],
                    'videos_analyzed': metadata['videos_analyzed']
                })
                
                self.pg_conn.commit()
                return True
                
        except Exception as e:
            self.pg_conn.rollback()
            logger.error(f"Failed to insert embedding for {channel_id}: {e}")
            return False
    
    def close_connections(self):
        """Close all database connections."""
        if self.mongo_client:
            self.mongo_client.close()
            logger.info("MongoDB connection closed")
        
        if self.pg_conn:
            self.pg_conn.close()
            logger.info("PostgreSQL connection closed")

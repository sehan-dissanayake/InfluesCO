import os
import sys
import logging
from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from pymongo import MongoClient
import warnings

warnings.filterwarnings('ignore')

# Setup logging with UTF-8 encoding for Windows
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('cluster_sync.log', encoding='utf-8'),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

# Load environment variables from backend/.env
project_root = Path(__file__).parent.parent
env_path = project_root / 'backend' / '.env'

if env_path.exists():
    load_dotenv(env_path)
    logger.info(f"Loaded environment variables from: {env_path}")
else:
    logger.error(f"Environment file not found at: {env_path}")
    sys.exit(1)

# Database configurations
POSTGRES_URI = os.getenv('POSTGRES_URI')
MONGODB_URL = os.getenv('MONGODB_URL')
DATABASE_NAME = os.getenv('DATABASE_NAME')

# Validate environment variables
if not POSTGRES_URI:
    logger.error("POSTGRES_URI not found in environment variables")
    sys.exit(1)
if not MONGODB_URL:
    logger.error("MONGODB_URL not found in environment variables")
    sys.exit(1)
if not DATABASE_NAME:
    logger.error("DATABASE_NAME not found in environment variables")
    sys.exit(1)


class ClusterIDSyncPipeline:
    """Pipeline for syncing cluster IDs from Neon to MongoDB."""
    
    def __init__(self):
        """Initialize database connections."""
        try:
            # PostgreSQL connection
            self.pg_engine = create_engine(POSTGRES_URI)
            logger.info("Connected to PostgreSQL (Neon)")
            
            # MongoDB connection
            self.mongo_client = MongoClient(MONGODB_URL)
            self.mongo_db = self.mongo_client[DATABASE_NAME]
            self.channel_summaries_collection = self.mongo_db['channel_summaries']
            logger.info("Connected to MongoDB")
            
        except Exception as e:
            logger.error(f"Database connection error: {e}")
            raise
    
    def fetch_cluster_ids_from_neon(self):
        """
        Fetch channel_id and cluster_id from Neon PostgreSQL.
        
        Returns:
            dict: Dictionary mapping channel_id to cluster_id
        """
        logger.info("Fetching cluster IDs from Neon (channel_embeddings_v3 table)...")
        
        query = """
        SELECT 
            channel_id,
            cluster_id
        FROM channel_embeddings_v3
        WHERE cluster_id IS NOT NULL
        ORDER BY channel_id
        """
        
        try:
            with self.pg_engine.connect() as connection:
                result = connection.execute(text(query))
                cluster_map = {row[0]: row[1] for row in result}
            
            logger.info(f"Fetched cluster IDs for {len(cluster_map)} channels from Neon")
            return cluster_map
            
        except Exception as e:
            logger.error(f"Error fetching cluster IDs from Neon: {e}")
            raise
    
    def fetch_channels_from_mongodb(self):
        """
        Fetch all channel_ids from MongoDB channel_summaries collection.
        
        Returns:
            list: List of channel_ids in MongoDB
        """
        logger.info("Fetching channels from MongoDB (channel_summaries collection)...")
        
        try:
            channels = list(self.channel_summaries_collection.find(
                {},
                {'channel_id': 1, '_id': 0}
            ))
            
            channel_ids = [ch['channel_id'] for ch in channels]
            logger.info(f"Found {len(channel_ids)} channels in MongoDB")
            return channel_ids
            
        except Exception as e:
            logger.error(f"Error fetching channels from MongoDB: {e}")
            raise
    
    def update_cluster_id_in_mongodb(self, channel_id, cluster_id):
        """
        Update cluster_id for a specific channel in MongoDB.
        
        Args:
            channel_id (str): The channel ID
            cluster_id (int): The cluster ID to set
        
        Returns:
            bool: True if successful, False otherwise
        """
        try:
            result = self.channel_summaries_collection.update_one(
                {'channel_id': channel_id},
                {'$set': {'cluster_id': cluster_id}}
            )
            
            if result.modified_count > 0:
                logger.info(f"Updated cluster_id={cluster_id} for channel: {channel_id}")
                return True
            elif result.matched_count > 0:
                logger.debug(f"Channel {channel_id} already has cluster_id={cluster_id}")
                return True
            else:
                logger.warning(f"Channel {channel_id} not found in MongoDB")
                return False
                
        except Exception as e:
            logger.error(f"Error updating channel {channel_id}: {e}")
            return False
    
    def run_sync_pipeline(self):
        """
        Main pipeline to sync cluster IDs from Neon to MongoDB.
        """
        logger.info("=" * 80)
        logger.info("Starting Cluster ID Sync Pipeline")
        logger.info("=" * 80)
        
        try:
            # Fetch data from both databases
            cluster_map = self.fetch_cluster_ids_from_neon()
            mongo_channel_ids = self.fetch_channels_from_mongodb()
            
            logger.info("\n" + "=" * 80)
            logger.info("Syncing cluster IDs...")
            logger.info("=" * 80)
            
            updated = 0
            skipped_not_in_neon = 0
            failed = 0
            
            # Process each channel in MongoDB
            for i, channel_id in enumerate(mongo_channel_ids, 1):
                logger.info(f"\n[{i}/{len(mongo_channel_ids)}] Processing: {channel_id}")
                
                # Check if cluster_id exists in Neon
                if channel_id not in cluster_map:
                    logger.warning(f"Skipped: Channel {channel_id} not found in Neon or has NULL cluster_id")
                    skipped_not_in_neon += 1
                    continue
                
                cluster_id = cluster_map[channel_id]
                
                # Update MongoDB
                if self.update_cluster_id_in_mongodb(channel_id, cluster_id):
                    updated += 1
                else:
                    failed += 1
            
            # Summary
            logger.info("\n" + "=" * 80)
            logger.info("Sync Pipeline Execution Summary")
            logger.info("=" * 80)
            logger.info(f"Total channels in MongoDB: {len(mongo_channel_ids)}")
            logger.info(f"Total cluster IDs in Neon: {len(cluster_map)}")
            logger.info(f"Successfully updated: {updated}")
            logger.info(f"Skipped (not in Neon or NULL): {skipped_not_in_neon}")
            logger.info(f"Failed: {failed}")
            logger.info(f"Success rate: {(updated/len(mongo_channel_ids)*100):.2f}%")
            logger.info("=" * 80)
            
        except Exception as e:
            logger.error(f"Pipeline execution failed: {e}")
            raise
        finally:
            self.close_connections()
    
    def close_connections(self):
        """Close database connections."""
        try:
            self.pg_engine.dispose()
            self.mongo_client.close()
            logger.info("Database connections closed")
        except Exception as e:
            logger.error(f"Error closing connections: {e}")


def main():
    """Main execution function."""
    try:
        pipeline = ClusterIDSyncPipeline()
        pipeline.run_sync_pipeline()
        logger.info("\nCluster ID sync completed successfully!")
    except Exception as e:
        logger.error(f"\nSync pipeline failed: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()

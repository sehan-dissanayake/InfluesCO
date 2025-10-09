import os
import sys
import logging
import time
import requests
from datetime import datetime, timezone
from typing import Dict, List, Optional
from pymongo import MongoClient
import psycopg2
from psycopg2.extras import execute_values

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

YOUTUBE_API_KEY = os.getenv('YOUTUBE_API_KEY')
MONGO_CONNECTION_STRING = os.getenv('MONGO_CONNECTION_STRING')
MONGO_DATABASE_NAME = os.getenv('MONGO_DATABASE_NAME', 'your_db_name') 
MONGO_CHANNELS_COLLECTION = os.getenv('MONGO_CHANNELS_COLLECTION', 'channels')
MONGO_SUMMARIES_COLLECTION = os.getenv('MONGO_SUMMARIES_COLLECTION', 'channel_summaries')
POSTGRES_CONNECTION_STRING = os.getenv('POSTGRES_CONNECTION_STRING')

# Log the status of the workflow
def log_run_status_to_db(status: str, message: str):
    """Logs the final status of the workflow run to a MongoDB collection."""
    try:
        client = MongoClient(MONGO_CONNECTION_STRING)
        db = client[MONGO_DATABASE_NAME]
        history_collection = db['workflow_history']
        
        history_collection.insert_one({
            "workflow_name": "daily_metrics_update",
            "run_timestamp_utc": datetime.now(timezone.utc),
            "status": status, # "SUCCESS" or "FAILURE"
            "message": message
        })
        client.close()
        logger.info("Successfully logged run status to the database.")
    except Exception as e:
        logger.error(f"Could not log run status to database. Error: {e}")

# Update Channel Metrics in MongoDB 

def update_mongo_data():
    """
    Fetches latest stats from YouTube API and updates the MongoDB collections.
    """
    logger.info("--- Starting Part 1: Updating MongoDB from YouTube API ---")
    
    # --- Database Connection ---
    try:
        mongo_client = MongoClient(MONGO_CONNECTION_STRING)
        mongo_db = mongo_client[MONGO_DATABASE_NAME]
        channels_collection = mongo_db[MONGO_CHANNELS_COLLECTION]
        summaries_collection = mongo_db[MONGO_SUMMARIES_COLLECTION]
        mongo_client.admin.command('ping') 
        logger.info(f"Successfully connected to MongoDB: {MONGO_DATABASE_NAME}")
    except Exception as e:
        logger.error(f"FATAL: Failed to connect to MongoDB. Exiting. Error: {e}")
        return False 

    try:
        channel_ids = [doc["channel_id"] for doc in summaries_collection.find({}, {"channel_id": 1}) if "channel_id" in doc]
        if not channel_ids: 
            logger.info("Summaries collection is empty, falling back to main channels collection.")
            channel_ids = [doc['data']['channel_info']['id'] for doc in channels_collection.find({}, {"data.channel_info.id": 1})]
        logger.info(f"Found {len(channel_ids)} channels to update.")
        if not channel_ids:
            logger.warning("No channel IDs found in the database. Nothing to update.")
            return True 
    except Exception as e:
        logger.error(f"Error getting channels from database: {e}")
        return False

    # --- Fetch Data from YouTube API in Batches ---
    all_statistics = {}
    batch_size = 50
    for i in range(0, len(channel_ids), batch_size):
        batch = channel_ids[i:i + batch_size]
        params = {
            'part': 'statistics,snippet',
            'id': ','.join(batch),
            'key': YOUTUBE_API_KEY
        }
        try:
            response = requests.get("https://www.googleapis.com/youtube/v3/channels", params=params, timeout=15)
            response.raise_for_status()
            data = response.json()
            for item in data.get('items', []):
                all_statistics[item['id']] = item
        except requests.exceptions.RequestException as e:
            logger.error(f"YouTube API request failed for a batch: {e}")
            continue 
        time.sleep(0.1) 

    # --- Update Documents in MongoDB ---
    updated_count = 0
    failed_count = 0
    for channel_id, item in all_statistics.items():
        try:
            update_data = {
                "statistics": item.get("statistics", {}),
                "snippet.title": item.get("snippet", {}).get("title"),
                "snippet.description": item.get("snippet", {}).get("description"),
                "snippet.customUrl": item.get("snippet", {}).get("customUrl"),
                "snippet.country": item.get("snippet", {}).get("country"),
                "last_updated": datetime.now(timezone.utc).isoformat()
            }
            update_data = {k: v for k, v in update_data.items() if v is not None}
            
            result = channels_collection.update_one(
                {"data.channel_info.id": channel_id},
                {"$set": {f"data.channel_info.{k}": v for k, v in update_data.items()}}
            )
            if result.modified_count > 0:
                updated_count += 1
            else:
                logger.warning(f"Could not find matching document in channels collection for ID: {channel_id}")
                failed_count += 1
                
        except Exception as e:
            logger.error(f"Error updating channel {channel_id} in MongoDB: {e}")
            failed_count += 1
    
    logger.info(f"MongoDB update complete. Updated: {updated_count}, Failed: {failed_count}")
    mongo_client.close()
    return True 

# Ingest Latest Metrics into PostgreSQL 

def ingest_metrics_to_postgres():
    """
    Connects to MongoDB, reads the latest metrics, and inserts them into PostgreSQL.
    """
    logger.info("--- Starting Part 2: Ingesting metrics from MongoDB to PostgreSQL ---")

    try:
        mongo_client = MongoClient(MONGO_CONNECTION_STRING)
        mongo_db = mongo_client[MONGO_DATABASE_NAME]
        channels_collection = mongo_db[MONGO_CHANNELS_COLLECTION]
    except Exception as e:
        logger.error(f"FATAL: Failed to connect to MongoDB for ingestion. Exiting. Error: {e}")
        return False

    # --- Fetch Data from MongoDB ---
    channels_cursor = channels_collection.find({}, {
        "data.channel_info.id": 1,
        "data.channel_info.statistics.viewCount": 1,
        "data.channel_info.statistics.subscriberCount": 1,
        "data.channel_info.statistics.videoCount": 1
    })

    data_to_insert = []
    current_timestamp = datetime.now(timezone.utc)

    for doc in channels_cursor:
        try:
            channel_info = doc.get("data", {}).get("channel_info", {})
            channel_id = channel_info.get("id")
            stats = channel_info.get("statistics", {})
            if channel_id and stats:
                data_to_insert.append((
                    current_timestamp,
                    channel_id,
                    int(stats.get("viewCount", 0)),
                    int(stats.get("subscriberCount", 0)),
                    int(stats.get("videoCount", 0))
                ))
        except (ValueError, TypeError) as e:
            logger.warning(f"Could not process document {doc.get('_id')}. Skipping. Error: {e}")

    mongo_client.close()
    logger.info(f"Collected {len(data_to_insert)} records from MongoDB.")
    if not data_to_insert:
        return True 

    pg_conn = None
    try:
        pg_conn = psycopg2.connect(POSTGRES_CONNECTION_STRING)
        pg_cursor = pg_conn.cursor()
        
        insert_query = """
            INSERT INTO channel_metrics (time, channel_id, view_count, subscriber_count, video_count)
            VALUES %s
            ON CONFLICT (time, channel_id) DO NOTHING;
        """
        
        execute_values(pg_cursor, insert_query, data_to_insert, page_size=1000)
        pg_conn.commit()
        logger.info(f"Successfully inserted/updated {len(data_to_insert)} records into PostgreSQL.")
        
    except Exception as e:
        logger.error(f"FATAL: Error during PostgreSQL insertion. Error: {e}")
        if pg_conn:
            pg_conn.rollback()
        return False
    finally:
        if pg_conn:
            pg_conn.close()

    return True

# --- Main Execution ---
if __name__ == "__main__":
    logger.info("🚀 Starting Daily Metrics Update Workflow...")
    
    mongo_success = update_mongo_data()
    
    if mongo_success:
        postgres_success = ingest_metrics_to_postgres()
        if postgres_success:
            logger.info("✅ Daily Metrics Update Workflow COMPLETED SUCCESSFULLY.")
            log_run_status_to_db(
                status="SUCCESS",
                message="Both MongoDB and PostgreSQL updates were successful."
            )
        else:
            logger.error("❌ Daily Metrics Update Workflow FAILED during PostgreSQL ingestion.")
            sys.exit(1) 
    else:
        logger.error("❌ Daily Metrics Update Workflow FAILED during MongoDB update.")
        sys.exit(1) 
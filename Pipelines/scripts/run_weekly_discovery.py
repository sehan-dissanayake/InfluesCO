import os
import sys
import logging
import time
import requests
import asyncio
import joblib
import re
import html
from datetime import datetime, timezone
from typing import Dict, List, Optional, Set
from pymongo import MongoClient
import psycopg2
from bs4 import BeautifulSoup
from huggingface_hub import AsyncInferenceClient
import numpy as np

# --- 1. Setup Logging ---
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

# --- 2. Configuration from Environment Variables ---
YOUTUBE_API_KEY = os.getenv('YOUTUBE_API_KEY')
MONGO_CONNECTION_STRING = os.getenv('MONGO_CONNECTION_STRING')
MONGO_DATABASE_NAME = os.getenv('MONGO_DATABASE_NAME')
MONGO_CHANNELS_COLLECTION = os.getenv('MONGO_CHANNELS_COLLECTION')
MONGO_SUMMARIES_COLLECTION = os.getenv('MONGO_SUMMARIES_COLLECTION')
POSTGRES_CONNECTION_STRING = os.getenv('POSTGRES_CONNECTION_STRING')
HF_API_TOKEN = os.getenv('HF_API_TOKEN')

# --- 3. Helper Functions & Classes ---

def scrape_popular_channels() -> Set[str]:
    """Scrapes youtubers.me for a unique set of Sri Lankan channel names."""
    logger.info("Starting web scrape for popular channel names...")
    all_names = set()
    base_url = "https://us.youtubers.me/sri-lanka/all/top-1000-most-popular-youtube-channels-in-sri-lanka?page="
    try:
        for page in range(1, 6): # Scrape first 5 pages
            resp = requests.get(f"{base_url}{page}", timeout=20)
            resp.raise_for_status()
            soup = BeautifulSoup(resp.text, "html.parser")
            for row in soup.select("table tr"):
                cols = row.find_all("td")
                if len(cols) >= 2:
                    name = cols[1].get_text(strip=True)
                    if name:
                        all_names.add(name)
            time.sleep(1) # Be respectful to the server
    except requests.RequestException as e:
        logger.error(f"Web scraping failed: {e}")
    logger.info(f"Scraped {len(all_names)} unique channel names.")
    return all_names

def normalize_name(name: str) -> str:
    """Converts a channel name to a simple, comparable format."""
    if not name:
        return ""
    # Convert to lowercase, remove whitespace and common separators
    return re.sub(r'[\s|_-]+', '', name.lower())

def get_existing_channel_names(db: 'Database') -> Set[str]:
    """Gets all normalized channel titles from the summaries collection."""
    logger.info("Fetching existing channel names from MongoDB summaries...")
    summaries_collection = db[MONGO_SUMMARIES_COLLECTION]
    names = set()
    for doc in summaries_collection.find({}, {"channel_title": 1}):
        title = doc.get("channel_title")
        if title:
            names.add(normalize_name(title))
    logger.info(f"Found {len(names)} existing channel names in the database.")
    return names

class YouTubeAPI:
    """A wrapper for YouTube Data API calls."""
    BASE_URL = "https://www.googleapis.com/youtube/v3"

    def search_channel(self, channel_name: str) -> Optional[str]:
        """Searches for a channel by name and returns its ID."""
        params = {
            'part': 'id',
            'q': channel_name,
            'type': 'channel',
            'key': YOUTUBE_API_KEY
        }
        try:
            res = requests.get(f"{self.BASE_URL}/search", params=params, timeout=15)
            res.raise_for_status()
            data = res.json()
            if data['items']:
                return data['items'][0]['id']['channelId']
        except Exception as e:
            logger.error(f"API search failed for '{channel_name}': {e}")
        return None

    def get_channel_details(self, channel_id: str) -> Optional[Dict]:
        """Gets comprehensive details for a given channel ID."""
        full_data = {}
        try:
            # Get channel info
            channel_params = {'part': 'snippet,contentDetails,statistics,topicDetails,brandingSettings', 'id': channel_id, 'key': YOUTUBE_API_KEY}
            channel_res = requests.get(f"{self.BASE_URL}/channels", params=channel_params, timeout=15).json()
            if not channel_res.get('items'): return None
            full_data['channel_info'] = channel_res['items'][0]

            # Get recent videos
            uploads_playlist_id = channel_res['items'][0]['contentDetails']['relatedPlaylists']['uploads']
            video_params = {'part': 'snippet,contentDetails,statistics,topicDetails', 'playlistId': uploads_playlist_id, 'maxResults': 5, 'key': YOUTUBE_API_KEY}
            video_res = requests.get(f"{self.BASE_URL}/playlistItems", params=video_params, timeout=15).json()
            video_ids = [item['contentDetails']['videoId'] for item in video_res.get('items', [])]
            
            if video_ids:
                videos_details_params = {'part': 'snippet,contentDetails,statistics,topicDetails', 'id': ','.join(video_ids), 'key': YOUTUBE_API_KEY}
                videos_details_res = requests.get(f"{self.BASE_URL}/videos", params=videos_details_params, timeout=15).json()
                full_data['recent_videos'] = videos_details_res.get('items', [])

                # Get comments for the most recent video
                if full_data['recent_videos']:
                    latest_video_id = full_data['recent_videos'][0]['id']
                    comment_params = {'part': 'snippet', 'videoId': latest_video_id, 'maxResults': 10, 'key': YOUTUBE_API_KEY}
                    comment_res = requests.get(f"{self.BASE_URL}/commentThreads", params=comment_params, timeout=15).json()
                    full_data['videos_with_comments'] = [
                        {**full_data['recent_videos'][0], 'comments': comment_res.get('items', [])}
                    ]
            return full_data
        except Exception as e:
            logger.error(f"Failed to get full details for channel ID {channel_id}: {e}")
            return None

class EmbeddingService:
    """Service to compute embeddings using Hugging Face Inference API."""
    def __init__(self):
        self.model_name = "sentence-transformers/paraphrase-multilingual-mpnet-base-v2"
        self.client = AsyncInferenceClient(token=HF_API_TOKEN)
        self.max_retries = 3
        self.base_delay = 5  # Increased delay for cold starts
    async def embed(self, text: str) -> List[float]:
        if not text or not text.strip(): return [0.0] * 768
        for attempt in range(self.max_retries):
            try:
                result = await self.client.feature_extraction(text=text, model=self.model_name)
                # Ensure the result is converted to float64 before returning
                embedding_array = np.array(result, dtype=np.float64)
                return embedding_array.tolist()
            except Exception as e:
                logger.warning(f"Embedding attempt {attempt + 1} failed. Retrying... Error: {e}")
                if attempt < self.max_retries - 1:
                    await asyncio.sleep(self.base_delay * (2 ** attempt))
                else:
                    logger.error(f"Embedding failed after {self.max_retries} attempts.")
                    raise

def clean_text(text):
    if not text or not isinstance(text, str): return ""
    text = html.unescape(text)
    text = re.sub(r'http[s]?://\S+', '', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def create_channel_representation(doc: Dict) -> Dict:
    # This function creates the text blob for embedding
    info = doc.get('data', {}).get('channel_info', {})
    snippet = info.get('snippet', {})
    branding = info.get('brandingSettings', {}).get('channel', {})
    
    title = clean_text(snippet.get('title', ''))
    desc = clean_text(snippet.get('description', ''))
    keywords = clean_text(branding.get('keywords', ''))
    
    text_blob = f"Title: {title}. Description: {desc}. Keywords: {keywords}."
    return {"channel_id": info.get('id'), "text_blob": text_blob}


def log_run_status_to_db(db, status: str, message: str):
    """Logs the final status of the workflow run to a MongoDB collection."""
    try:
        history_collection = db['workflow_history']
        history_collection.insert_one({
            "workflow_name": "weekly_new_channel_discovery",
            "run_timestamp_utc": datetime.now(timezone.utc),
            "status": status, "message": message
        })
        logger.info("Successfully logged run status to the database.")
    except Exception as e:
        logger.error(f"Could not log run status to database. Error: {e}")


# --- 4. Main Execution Logic ---

async def main():
    logger.info("🚀 Starting Weekly New Channel Discovery Workflow...")
    
    # --- Step 1: Scrape and Identify New Channels ---
    scraped_names = scrape_popular_channels()
    if not scraped_names:
        logger.warning("Scraping returned no names. Exiting workflow.")
        # We need a DB connection to log the status
        try:
            mongo_client = MongoClient(MONGO_CONNECTION_STRING)
            db = mongo_client[MONGO_DATABASE_NAME]
            log_run_status_to_db(db, "SUCCESS", "Scraping returned no names. No new channels to process.")
            mongo_client.close()
        except Exception as e:
            logger.error(f"Could not connect to DB to log empty scrape status: {e}")
        return

    try:
        mongo_client = MongoClient(MONGO_CONNECTION_STRING)
        db = mongo_client[MONGO_DATABASE_NAME]
        existing_normalized_names = get_existing_channel_names(db)
        
        new_names_to_process = []
        for name in scraped_names:
            if normalize_name(name) not in existing_normalized_names:
                new_names_to_process.append(name)
                
        logger.info(f"Found {len(new_names_to_process)} potential new channels to process.")
        if not new_names_to_process:
            log_run_status_to_db(db, "SUCCESS", "No new channels found to process.")
            mongo_client.close()
            return
            
    except Exception as e:
        logger.fatal(f"Failed to connect to MongoDB or get existing names. Exiting. Error: {e}")
        sys.exit(1)

    # --- Step 2: Process Each New Channel ---
    yt_api = YouTubeAPI()
    embedding_service = EmbeddingService()
    kmeans_model = joblib.load('./models/kmeans_model.joblib')
    pg_conn = psycopg2.connect(POSTGRES_CONNECTION_STRING)
    
    channels_collection = db[MONGO_CHANNELS_COLLECTION]
    summaries_collection = db[MONGO_SUMMARIES_COLLECTION]
    
    processed_count = 0
    for name in new_names_to_process:
        logger.info(f"--- Processing potential new channel: {name} ---")
        channel_id = yt_api.search_channel(name)
        if not channel_id:
            logger.warning(f"Could not find a channel ID for '{name}'. Skipping.")
            continue

        full_data = yt_api.get_channel_details(channel_id)
        if not full_data:
            logger.warning(f"Could not fetch full details for channel ID '{channel_id}'. Skipping.")
            continue
        
        # 1. Store raw data in MongoDB using upsert (THE SAFEGUARD)
        doc_to_insert = {
            "uploaded_at": datetime.now(timezone.utc),
            "data": full_data,
            "original_search_name": name
        }
        channels_collection.update_one(
            {"_id": channel_id}, 
            {"$set": doc_to_insert, "$setOnInsert": {"_id": channel_id}}, 
            upsert=True
        )
        logger.info(f"Upserted raw data for {channel_id} in MongoDB.")

        # 2. Create representation and embedding
        representation = create_channel_representation({"_id": channel_id, **doc_to_insert})
        embedding = await embedding_service.embed(representation['text_blob'])
        logger.info(f"Generated embedding for {channel_id}.")

        # 3. Store embedding in PostgreSQL
        try:
            with pg_conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO channel_embeddings_v2 (channel_id, embedding, last_updated)
                    VALUES (%s, %s, NOW())
                    ON CONFLICT (channel_id) DO UPDATE SET embedding = EXCLUDED.embedding, last_updated = NOW();
                    """,
                    (channel_id, embedding)
                )
                pg_conn.commit()
            logger.info(f"Stored embedding for {channel_id} in PostgreSQL.")
        except Exception as e:
            pg_conn.rollback()
            logger.error(f"Failed to store embedding for {channel_id}: {e}")
            continue

        # 4. Assign cluster ID
        # Debug: Check embedding type and convert properly
        logger.info(f"Embedding type: {type(embedding)}, length: {len(embedding) if hasattr(embedding, '__len__') else 'N/A'}")
        
        # Ensure embedding is properly shaped and typed for K-means prediction
        # Convert to numpy array with explicit float64 dtype
        embedding_np = np.array(embedding, dtype=np.float64).reshape(1, -1)
        logger.info(f"Converted embedding shape: {embedding_np.shape}, dtype: {embedding_np.dtype}")
        
        cluster_id = kmeans_model.predict(embedding_np)[0]
        logger.info(f"Assigned cluster ID {cluster_id} to {channel_id}.")

        # 5. Store summary with cluster ID (Corrected and Explicit Version)
        summary_doc = {
            "_id": channel_id,
            "channel_id": channel_id,
            "channel_title": full_data['channel_info']['snippet']['title'],
            "last_updated": datetime.now(timezone.utc),
            "cluster_id": int(cluster_id)
        }
        summaries_collection.update_one({"_id": channel_id}, {"$set": summary_doc}, upsert=True)
        logger.info(f"Stored summary with cluster ID for {channel_id}.")
        processed_count += 1
    
    pg_conn.close()
    found_count = len(new_names_to_process)
    log_run_status_to_db(db, "SUCCESS", f"Found {found_count} potential new channels. Successfully processed and stored {processed_count} of them.")
    mongo_client.close()
    logger.info("✅ Weekly New Channel Discovery Workflow COMPLETED SUCCESSFULLY.")

if __name__ == "__main__":
    asyncio.run(main())
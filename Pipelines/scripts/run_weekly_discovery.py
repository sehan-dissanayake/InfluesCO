import os
import sys
import logging
import time
import requests
import asyncio
import joblib
import re
import html
import subprocess
import json
import pandas as pd
from datetime import datetime, timezone
from typing import Dict, List, Optional, Set
from pymongo import MongoClient, UpdateOne
from pymongo.database import Database
import psycopg2
from psycopg2.extras import execute_batch
from bs4 import BeautifulSoup
from huggingface_hub import AsyncInferenceClient
import numpy as np

from sklearn.preprocessing import normalize
from sklearn.neighbors import NearestNeighbors
import scipy.sparse as sp

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

YOUTUBE_API_KEY = os.getenv('YOUTUBE_API_KEY')
MONGO_CONNECTION_STRING = os.getenv('MONGO_CONNECTION_STRING')
MONGO_DATABASE_NAME = os.getenv('MONGO_DATABASE_NAME')
MONGO_CHANNELS_COLLECTION = os.getenv('MONGO_CHANNELS_COLLECTION')
MONGO_SUMMARIES_COLLECTION = os.getenv('MONGO_SUMMARIES_COLLECTION')
POSTGRES_CONNECTION_STRING = os.getenv('POSTGRES_CONNECTION_STRING')
HF_API_TOKEN = os.getenv('HF_API_TOKEN')
BASE_PATH = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # Points to Pipelines directory 


def scrape_popular_channels() -> Set[str]:
    """Scrapes youtubers.me for a unique set of Sri Lankan channel names."""
    logger.info("Starting web scrape for popular channel names...")
    all_names = set()
    base_url = "https://us.youtubers.me/sri-lanka/all/top-1000-most-popular-youtube-channels-in-sri-lanka?page="
    try:
        for page in range(1, 6): 
            resp = requests.get(f"{base_url}{page}", timeout=20)
            resp.raise_for_status()
            soup = BeautifulSoup(resp.text, "html.parser")
            for row in soup.select("table tr"):
                cols = row.find_all("td")
                if len(cols) >= 2:
                    name = cols[1].get_text(strip=True)
                    if name:
                        all_names.add(name)
            time.sleep(1) 
    except requests.RequestException as e:
        logger.error(f"Web scraping failed: {e}")
    logger.info(f"Scraped {len(all_names)} unique channel names.")
    return all_names

def normalize_name(name: str) -> str:
    """Converts a channel name to a simple, comparable format."""
    if not name:
        return ""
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
        self.base_delay = 5  
    async def embed(self, text: str) -> List[float]:
        if not text or not text.strip(): return [0.0] * 768
        for attempt in range(self.max_retries):
            try:
                result = await self.client.feature_extraction(text=text, model=self.model_name)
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

def get_active_model_path(db: Database) -> str:
    """
    Fetches the active K-Means model path from the system_config collection in MongoDB.
    """
    logger.info("Fetching active model configuration from MongoDB...")
    try:
        config_collection = db['system_config']
        active_model_config = config_collection.find_one({"_id": "active_models"})
        
        if active_model_config and 'kmeans_model_path' in active_model_config:
            model_path = active_model_config['kmeans_model_path']
            logger.info(f"Found active model path: {model_path}")
            return model_path
        else:
            logger.error("Active model configuration not found in database.")
            raise FileNotFoundError("Active model path not configured in system_config.")
            
    except Exception as e:
        logger.error(f"Could not retrieve active model path from MongoDB: {e}")
        raise



def perform_semantic_smoothing(pg_conn, channel_ids: List[str], embeddings_np: np.ndarray):
    """
    Applies semantic graph smoothing to the embeddings and updates them in PostgreSQL.
    """
    logger.info("--- Starting semantic graph smoothing ---")
    try:
        if embeddings_np.size == 0:
            logger.warning("No embeddings provided to smooth. Skipping.")
            return

        # 1. Normalize Embeddings
        logger.info("Normalizing embeddings...")
        X_norm = normalize(embeddings_np, norm='l2', axis=1)

        # 2. Build a sparse KNN adjacency matrix
        logger.info("Building KNN graph (k=10)...")
        nbrs = NearestNeighbors(n_neighbors=10 + 1, metric="cosine", n_jobs=-1).fit(X_norm)
        distances, indices = nbrs.kneighbors(X_norm)
        
        rows, cols, data = [], [], []
        for i in range(X_norm.shape[0]):
            for dist, j in zip(distances[i, 1:], indices[i, 1:]): # Exclude self
                weight = max(0.0, 1.0 - dist)
                rows.append(i); cols.append(j); data.append(weight)

        A = sp.coo_matrix((data, (rows, cols)), shape=(X_norm.shape[0], X_norm.shape[0]))
        A = A + A.T # Make symmetric
        A = A + sp.eye(X_norm.shape[0]) # Add self-loops
        A = A.tocsr()

        # 3. Normalize the adjacency matrix
        deg = np.array(A.sum(axis=1)).flatten()
        deg_inv_sqrt = np.power(deg, -0.5, where=deg > 0)
        D_inv_sqrt = sp.diags(deg_inv_sqrt)
        S = D_inv_sqrt @ A @ D_inv_sqrt

        # 4. Apply smoothing
        logger.info("Applying smoothing (alpha=0.8, K=5)...")
        alpha, K = 0.8, 5
        H0 = X_norm.copy()
        H = X_norm.copy()
        for _ in range(K):
            H = (1 - alpha) * S.dot(H) + alpha * H0
        
        smoothed_embeddings = H

        # 5. Bulk update the 'smoothed_embedding' column in PostgreSQL
        logger.info("Performing bulk update of smoothed embeddings in PostgreSQL...")
        update_data = [
            (json.dumps(smoothed_embeddings[i].tolist()), channel_ids[i])
            for i in range(len(channel_ids))
        ]
        
        update_query = """
            UPDATE channel_embeddings_v2
            SET smoothed_embedding = %s
            WHERE channel_id = %s;
        """
        with pg_conn.cursor() as cur:
            execute_batch(cur, update_query, update_data)
            pg_conn.commit()
            
        logger.info("Successfully updated smoothed embeddings for all channels.")
        logger.info("--- Semantic graph smoothing finished successfully ---")

    except Exception as e:
        logger.error(f"An error occurred during semantic smoothing: {e}", exc_info=True)



def recluster_and_update_all_channels(kmeans_model, pg_conn, db: Database, new_channels_data: List[Dict]):
    """
    Fetches all embeddings, re-predicts clusters, and bulk-updates both
    MongoDB summaries and the new PostgreSQL cluster table.
    """
    logger.info("--- Starting global re-clustering of all channels ---")
    try:
        # 1. Fetch all channel IDs and embeddings from PostgreSQL
        logger.info("Fetching all embeddings for re-clustering...")
        df_embeddings = pd.read_sql("SELECT channel_id, embedding FROM channel_embeddings_v2", pg_conn)
        if df_embeddings.empty:
            logger.warning("No embeddings found in PostgreSQL. Skipping re-clustering.")
            return

        channel_ids = df_embeddings['channel_id'].tolist()
        embeddings_list = df_embeddings['embedding'].apply(json.loads).tolist()
        embeddings_np = np.array(embeddings_list, dtype=np.float32)

        # 2. Predict new clusters for all embeddings
        logger.info(f"Predicting new clusters for {len(channel_ids)} channels...")
        all_cluster_ids = kmeans_model.predict(embeddings_np)

        # 3. Perform an efficient bulk update in MongoDB
        summaries_collection = db[MONGO_SUMMARIES_COLLECTION]
        update_operations = []
        new_channel_titles = {
            ch['data']['channel_info']['id']: ch['data']['channel_info']['snippet']['title']
            for ch in new_channels_data
        }
        for i, channel_id in enumerate(channel_ids):
            new_cluster_id = int(all_cluster_ids[i])
            update_doc = {
                "cluster_id": new_cluster_id,
                "last_updated": datetime.now(timezone.utc)
            }
            if channel_id in new_channel_titles:
                update_doc["channel_title"] = new_channel_titles[channel_id]
                update_doc["channel_id"] = channel_id
            update_operations.append(
                UpdateOne({"_id": channel_id}, {"$set": update_doc}, upsert=True)
            )
        
        if update_operations:
            logger.info(f"Performing bulk upsert for {len(update_operations)} channels in MongoDB summaries...")
            result = summaries_collection.bulk_write(update_operations)
            logger.info(f"MongoDB bulk upsert complete. Matched: {result.matched_count}, Modified: {result.modified_count}, Upserted: {result.upserted_count}.")

        # --- 4. NEW: Perform an efficient bulk upsert in PostgreSQL ---
        logger.info(f"Performing bulk upsert for {len(channel_ids)} channels in PostgreSQL table 'channel_embeddings_v3'...")
        data_to_upsert = [
            (channel_id, int(all_cluster_ids[i]))
            for i, channel_id in enumerate(channel_ids)
        ]
        upsert_query = """
            INSERT INTO channel_embeddings_v3 (channel_id, cluster_id)
            VALUES (%s, %s)
            ON CONFLICT (channel_id) DO UPDATE SET
                cluster_id = EXCLUDED.cluster_id;
        """
        with pg_conn.cursor() as cur:
            execute_batch(cur, upsert_query, data_to_upsert)
            pg_conn.commit()
        logger.info("PostgreSQL bulk upsert to 'channel_embeddings_v3' complete.")
        
        perform_semantic_smoothing(pg_conn, channel_ids, embeddings_np)
        logger.info("--- Global re-clustering finished successfully ---")

    except Exception as e:
        logger.error(f"An error occurred during global re-clustering: {e}", exc_info=True)
        raise


async def main():
    logger.info("🚀 Starting Weekly New Channel Discovery Workflow...")
    
    # Log environment and path information for debugging
    logger.info(f"Current working directory: {os.getcwd()}")
    logger.info(f"Script BASE_PATH: {BASE_PATH}")
    logger.info(f"BASE_PATH exists: {os.path.exists(BASE_PATH)}")
    
    try:
        mongo_client = MongoClient(MONGO_CONNECTION_STRING)
        db = mongo_client[MONGO_DATABASE_NAME]
        pg_conn = psycopg2.connect(POSTGRES_CONNECTION_STRING)
    except Exception as e:
        logger.fatal(f"Failed to establish initial database connections. Exiting. Error: {e}")
        sys.exit(1)

    try:
        scraped_names = scrape_popular_channels()
        if not scraped_names:
            log_run_status_to_db(db, "SUCCESS", "Scraping returned no names.")
            return

        existing_normalized_names = get_existing_channel_names(db)
        new_names_to_process = [
            name for name in scraped_names 
            if normalize_name(name) not in existing_normalized_names
        ]
        
        if not new_names_to_process:
            log_run_status_to_db(db, "SUCCESS", "No new channels found to process.")
            return
            
        logger.info(f"Found {len(new_names_to_process)} potential new channels to process.")

        yt_api = YouTubeAPI()
        embedding_service = EmbeddingService()
        channels_collection = db[MONGO_CHANNELS_COLLECTION]
        
        newly_processed_channels_data = [] 
        for name in new_names_to_process:
            logger.info(f"--- Processing new channel: {name} ---")
            channel_id = yt_api.search_channel(name)
            if not channel_id: continue
            
            full_data = yt_api.get_channel_details(channel_id)
            if not full_data: continue

            doc_to_insert = {
                "_id": channel_id,
                "uploaded_at": datetime.now(timezone.utc),
                "data": full_data,
                "original_search_name": name
            }
            channels_collection.update_one({"_id": channel_id}, {"$set": doc_to_insert}, upsert=True)
            newly_processed_channels_data.append(doc_to_insert) 

            representation = create_channel_representation(doc_to_insert)
            embedding = await embedding_service.embed(representation['text_blob'])

            with pg_conn.cursor() as cur:
                cur.execute(
                    "INSERT INTO channel_embeddings_v2 (channel_id, embedding, last_updated) VALUES (%s, %s, NOW()) "
                    "ON CONFLICT (channel_id) DO UPDATE SET embedding = EXCLUDED.embedding, last_updated = NOW();",
                    (channel_id, json.dumps(embedding)) 
                )
                pg_conn.commit()
            logger.info(f"Stored embedding for {channel_id} in PostgreSQL.")

        logger.info("Running 'dvc pull' to sync models...")
        try:
            # Change to the BASE_PATH directory and run dvc pull
            result = subprocess.run(['dvc', 'pull'], check=True, cwd=BASE_PATH, capture_output=True, text=True)
            logger.info(f"DVC pull completed successfully: {result.stdout}")
        except subprocess.CalledProcessError as e:
            logger.error(f"DVC pull failed: {e.stderr}")
            raise
        
        active_model_path = get_active_model_path(db)
        if not os.path.isabs(active_model_path):
            if active_model_path.startswith("Pipelines/"):
                relative_path = active_model_path[len("Pipelines/"):]
                absolute_model_path = os.path.join(BASE_PATH, relative_path)
            else:
                absolute_model_path = os.path.join(BASE_PATH, active_model_path)
        else:
            absolute_model_path = active_model_path
            
        if not os.path.exists(absolute_model_path):
            raise FileNotFoundError(f"Model file not found at: {absolute_model_path}")
            
        logger.info(f"Loading K-means model from: {absolute_model_path}")
        kmeans_model = joblib.load(absolute_model_path)
        
        recluster_and_update_all_channels(kmeans_model, pg_conn, db, newly_processed_channels_data)
        
        log_run_status_to_db(db, "SUCCESS", f"Processed {len(newly_processed_channels_data)} new channels and re-clustered all known channels.")

    except Exception as e:
        logger.fatal(f"A fatal error occurred in the workflow: {e}", exc_info=True)
        log_run_status_to_db(db, "FAILED", f"A fatal error occurred: {e}")
        sys.exit(1)
    finally:
        if 'pg_conn' in locals() and pg_conn: pg_conn.close()
        if 'mongo_client' in locals() and mongo_client: mongo_client.close()
        logger.info("Weekly New Channel Discovery Workflow finished.")

if __name__ == "__main__":
    asyncio.run(main())
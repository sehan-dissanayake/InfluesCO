import os
import pandas as pd
from pymongo import MongoClient
import subprocess
from datetime import datetime
import tempfile
import shutil
import sys

KAGGLE_DATASET_ID = os.getenv("KAGGLE_DATASET_ID")
MONGO_CONNECTION_STRING = os.getenv("MONGO_CONNECTION_STRING")

if not KAGGLE_DATASET_ID:
    sys.exit("Error: KAGGLE_DATASET_ID not set in environment variables.")
if not MONGO_CONNECTION_STRING:
    sys.exit("Error: MONGO_CONNECTION_STRING not set in environment variables.")

try:
    mongo_client = MongoClient(MONGO_CONNECTION_STRING)
    mongo_db = mongo_client['youtube_data']
    channels_collection = mongo_db['channels']
    # Test connection
    mongo_client.server_info()
    print(f"Connected to MongoDB database: youtube_data")
except Exception as e:
    sys.exit(f"MongoDB connection failed: {e}")

with tempfile.TemporaryDirectory() as tmpdir:
    print(f"Using temporary directory: {tmpdir}")

    # Download existing dataset from Kaggle
    print("Downloading existing Kaggle dataset...")
    try:
        subprocess.run([
            "kaggle", "datasets", "download",
            "-d", KAGGLE_DATASET_ID,
            "-p", tmpdir,
            "--unzip"
        ], check=True)
    except subprocess.CalledProcessError as e:
        sys.exit(f"Failed to download Kaggle dataset: {e}")

    # Export updated data from MongoDB
    output_csv = os.path.join(tmpdir, "channels_data.csv")
    print(f"Fetching channel data from MongoDB...")

    try:
        # Fetch all documents from channels collection
        channels_data = list(channels_collection.find())
        
        if not channels_data:
            sys.exit("No data found in channels collection.")
        
        # Convert MongoDB documents to DataFrame
        df = pd.DataFrame(channels_data)
        
        # Remove MongoDB _id field if present (not needed in CSV)
        if '_id' in df.columns:
            df = df.drop('_id', axis=1)
        
        # Save to CSV
        df.to_csv(output_csv, index=False)
        print(f"Exported {len(df)} rows to '{output_csv}'.")
    except Exception as e:
        sys.exit(f"Error exporting data from MongoDB: {e}")
    finally:
        mongo_client.close()

    # Ensure metadata file exists and copy it to tmpdir
    base_path = os.path.dirname(os.path.abspath(__file__))
    src_metadata = os.path.join(base_path, "dataset-metadata.json")
    dst_metadata = os.path.join(tmpdir, "dataset-metadata.json")

    if os.path.exists(src_metadata):
        shutil.copy(src_metadata, dst_metadata)
        print(f"Copied metadata file to '{dst_metadata}'.")
    else:
        sys.exit(f"Metadata file not found at '{src_metadata}'. "
                 "Kaggle upload requires dataset-metadata.json.")

    # Upload new dataset version to Kaggle
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    msg = f"Automated update of channels_data.csv on {timestamp}"

    print("Uploading new dataset version to Kaggle...")
    try:
        subprocess.run([
            "kaggle", "datasets", "version",
            "-p", tmpdir,
            "-m", msg
        ], check=True)
        print("Kaggle dataset updated successfully.")
    except subprocess.CalledProcessError as e:
        sys.exit(f"Kaggle upload failed: {e}")

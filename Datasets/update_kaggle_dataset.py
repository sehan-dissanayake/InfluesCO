import os
import pandas as pd
from sqlalchemy import create_engine, text
import subprocess
from datetime import datetime
import tempfile
import shutil

# Environment variables
KAGGLE_DATASET_ID = os.getenv("KAGGLE_DATASET_ID")  
DATABASE_URL = os.getenv("NEON_API_KEY")

if not KAGGLE_DATASET_ID:
    raise ValueError("KAGGLE_DATASET_ID not set in environment variables.")
if not DATABASE_URL:
    raise ValueError("NEON_API_KEY not set in environment variables.")

# Connect to the database
try:
    engine = create_engine(DATABASE_URL)
    with engine.connect() as conn:
        result = conn.execute(text("SELECT version();"))
        print(f"Connected to DB, version: {result.fetchone()[0]}")
except Exception as e:
    print(f"Database connection failed: {e}")
    engine = None

if engine is not None:
    with tempfile.TemporaryDirectory() as tmpdir:
        print(f"Using temporary directory: {tmpdir}")

        # Download the existing dataset from Kaggle
        print("Downloading existing Kaggle dataset...")
        subprocess.run([
            "kaggle", "datasets", "download",
            "-d", KAGGLE_DATASET_ID,
            "-p", tmpdir,
            "--unzip"
        ], check=True)

        # Export updated channel_metrics from the database
        table_name = "channel_metrics"
        output_csv = os.path.join(tmpdir, f"{table_name}.csv")
        print(f"Updating '{table_name}' from database...")

        try:
            df = pd.read_sql(f"SELECT * FROM {table_name};", engine)
            df.to_csv(output_csv, index=False)
            print(f"Exported {len(df)} rows to '{output_csv}'.")
        except Exception as e:
            print(f"Error exporting table: {e}")
            raise

        # Ensure dataset-metadata.json is in the temp folder
        base_path = os.path.dirname(__file__)
        src_metadata = os.path.join(base_path, "dataset-metadata.json")
        dst_metadata = os.path.join(tmpdir, "dataset-metadata.json")

        if os.path.exists(src_metadata):
            shutil.copy(src_metadata, dst_metadata)
            print(f"Copied metadata file to {dst_metadata}")
        else:
            raise FileNotFoundError(f"{src_metadata} not found. Kaggle upload requires dataset-metadata.json.")

        # Upload updated dataset back to Kaggle
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        msg = f"Automated update of channel_metrics.csv on {timestamp}"

        print("Uploading new dataset version to Kaggle...")
        subprocess.run([
            "kaggle", "datasets", "version",
            "-p", tmpdir,
            "-m", msg
        ], check=True)

        print("Kaggle dataset updated successfully.")

else:
    print("Database engine not initialized. Exiting.")
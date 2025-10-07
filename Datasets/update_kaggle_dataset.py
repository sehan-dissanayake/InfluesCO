import os
import pandas as pd
from sqlalchemy import create_engine, text
import subprocess
from datetime import datetime
import tempfile
import shutil
import sys

KAGGLE_DATASET_ID = os.getenv("KAGGLE_DATASET_ID")
DATABASE_URL = os.getenv("NEON_API_KEY")

if not KAGGLE_DATASET_ID:
    sys.exit("Error: KAGGLE_DATASET_ID not set in environment variables.")
if not DATABASE_URL:
    sys.exit("Error: NEON_API_KEY not set in environment variables.")

try:
    engine = create_engine(DATABASE_URL)
    with engine.connect() as conn:
        result = conn.execute(text("SELECT version();"))
        print(f"Connected to DB, version: {result.fetchone()[0]}")
except Exception as e:
    sys.exit(f"Database connection failed: {e}")

with tempfile.TemporaryDirectory() as tmpdir:
    print(f"Using temporary directory: {tmpdir}")

    # Download existing dataset from Kaggle
    print("⬇Downloading existing Kaggle dataset...")
    try:
        subprocess.run([
            "kaggle", "datasets", "download",
            "-d", KAGGLE_DATASET_ID,
            "-p", tmpdir,
            "--unzip"
        ], check=True)
    except subprocess.CalledProcessError as e:
        sys.exit(f"Failed to download Kaggle dataset: {e}")

    # Export updated data from database
    table_name = "channel_metrics"
    output_csv = os.path.join(tmpdir, f"{table_name}.csv")
    print(f"Updating '{table_name}' from database...")

    try:
        df = pd.read_sql(f"SELECT * FROM {table_name};", engine)
        df.to_csv(output_csv, index=False)
        print(f"Exported {len(df)} rows to '{output_csv}'.")
    except Exception as e:
        sys.exit(f"Error exporting table '{table_name}': {e}")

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
    msg = f"Automated update of channel_metrics.csv on {timestamp}"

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

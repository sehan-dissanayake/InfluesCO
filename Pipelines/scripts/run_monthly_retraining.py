import os
import sys
import logging
import subprocess
from datetime import datetime
import joblib
import mlflow
import numpy as np
import pandas as pd
import psycopg2
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

# --- 1. Setup ---
# This setup assumes the script is run from the root of the repository.
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

# --- 2. Configuration ---
# Correct paths relative to the repository root
BASE_PATH = "Pipelines"
MODELS_PATH = os.path.join(BASE_PATH, "models")

# Environment variables for database connections
POSTGRES_CONNECTION_STRING = os.getenv('POSTGRES_CONNECTION_STRING')
MLFLOW_TRACKING_URI = os.getenv('MLFLOW_TRACKING_URI')

# Model training parameters
K_VALUES_TO_TEST = [10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40]

# --- 3. Helper Functions ---

def fetch_all_embeddings(pg_conn) -> np.ndarray:
    """Fetches all channel embeddings from PostgreSQL."""
    logger.info("Fetching all channel embeddings from the database...")
    try:
        df = pd.read_sql("SELECT embedding FROM channel_embeddings_v2;", pg_conn)
        embeddings = np.array(df['embedding'].tolist(), dtype=np.float32)
        logger.info(f"Successfully fetched {embeddings.shape[0]} embeddings.")
        return embeddings
    except Exception as e:
        logger.error(f"Failed to fetch embeddings: {e}")
        return np.array([])

def git_commit_and_push(commit_message: str):
    """Commits and pushes the new DVC pointer file to Git."""
    logger.info("Committing DVC pointer file to Git...")
    try:
        # Configure Git user for the GitHub Actions runner
        subprocess.run(['git', 'config', '--global', 'user.name', 'github-actions'], check=True)
        subprocess.run(['git', 'config', '--global', 'user.email', 'github-actions@github.com'], check=True)
        
        # Add only the .dvc files within our pipeline's directory.
        dvc_files_path = os.path.join(BASE_PATH, "**/*.dvc")
        subprocess.run(['git', 'add', dvc_files_path], check=True)
        
        # Commit and push
        subprocess.run(['git', 'commit', '-m', commit_message], check=True)
        subprocess.run(['git', 'push'], check=True)
        logger.info("Successfully committed and pushed DVC pointer file to Git.")
    except subprocess.CalledProcessError as e:
        logger.error(f"A Git command failed: {e}")
    except Exception as e:
        logger.error(f"An unexpected error occurred during Git operations: {e}")

# --- 4. Main Execution Logic ---

def main():
    logger.info("🚀 Starting Monthly K-Means Retraining Workflow...")
    
    # Configure MLflow to connect to the remote Neon database
    if not MLFLOW_TRACKING_URI:
        logger.error("MLFLOW_TRACKING_URI environment variable not set. Exiting.")
        sys.exit(1)
    mlflow.set_tracking_uri(MLFLOW_TRACKING_URI)
    logger.info(f"MLflow tracking URI set to: {MLFLOW_TRACKING_URI}")
    
    pg_conn = None
    try:
        pg_conn = psycopg2.connect(POSTGRES_CONNECTION_STRING)
        embeddings = fetch_all_embeddings(pg_conn)

        if embeddings.size == 0:
            logger.error("No embeddings found. Exiting workflow.")
            sys.exit(1)

        mlflow.set_experiment("KMeans Clustering Retraining")
        best_score = -1
        best_model = None
        best_k = 0

        logger.info(f"Testing k values: {K_VALUES_TO_TEST}")
        for k in K_VALUES_TO_TEST:
            with mlflow.start_run():
                logger.info(f"--- Training model with k={k} ---")
                mlflow.log_param("k", k)
                
                kmeans = KMeans(n_clusters=k, random_state=42, n_init='auto')
                kmeans.fit(embeddings)
                
                score = silhouette_score(embeddings, kmeans.labels_)
                mlflow.log_metric("silhouette_score", score)
                logger.info(f"Silhouette score for k={k}: {score:.4f}")

                if score > best_score:
                    best_score = score
                    best_model = kmeans
                    best_k = k
        
        logger.info(f"Best model found with k={best_k} and Silhouette Score: {best_score:.4f}")

        # Ensure the models directory exists
        os.makedirs(MODELS_PATH, exist_ok=True)
        
        # Save the best model with a timestamp using the correct path
        date_str = datetime.now().strftime("%Y-%m-%d")
        model_filename = f"kmeans_model_{date_str}.joblib"
        model_path = os.path.join(MODELS_PATH, model_filename)
        joblib.dump(best_model, model_path)
        logger.info(f"Best model saved to {model_path}")

        # Version the new model with DVC
        logger.info(f"Versioning new model '{model_path}' with DVC...")
        # We need to run DVC commands from within the pipeline directory
        subprocess.run(['dvc', 'add', model_path], check=True, cwd=BASE_PATH)
        subprocess.run(['dvc', 'push'], check=True, cwd=BASE_PATH)
        
        # Commit the new .dvc file to Git
        commit_message = f"chore(retrain): Add new KMeans model for {date_str} with k={best_k}"
        git_commit_and_push(commit_message)

    except Exception as e:
        logger.fatal(f"A fatal error occurred in the retraining workflow: {e}", exc_info=True)
        sys.exit(1)
    finally:
        if pg_conn:
            pg_conn.close()
        logger.info("✅ Monthly Retraining Workflow COMPLETED SUCCESSFULLY.")

if __name__ == "__main__":
    main()
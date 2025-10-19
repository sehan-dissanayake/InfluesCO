import logging
from typing import List, Optional
import asyncio
from datetime import datetime

from app.database import db
from app.models.experiment import KMeansRun

logger = logging.getLogger(__name__)

class ExperimentService:
    @staticmethod
    async def get_kmeans_training_runs() -> List[KMeansRun]:
        try:
            if not db.pg_pool:
                logger.error("PostgreSQL pool not available")
                return []
            
            query = """
                WITH ranked_runs AS (
                    SELECT
                        r.run_uuid,
                        r.start_time,
                        r.status,
                        p.value::INTEGER AS k_value,
                        m.value::FLOAT AS silhouette_score,
                        DATE(TO_TIMESTAMP(r.start_time / 1000.0)) AS training_date,
                        ROW_NUMBER() OVER (
                            PARTITION BY DATE(TO_TIMESTAMP(r.start_time / 1000.0))
                            ORDER BY m.value DESC
                        ) AS rank
                    FROM
                        runs r
                    LEFT JOIN
                        params p ON r.run_uuid = p.run_uuid AND p.key = 'k'
                    LEFT JOIN
                        metrics m ON r.run_uuid = m.run_uuid AND m.key = 'silhouette_score'
                    WHERE
                        r.experiment_id = (
                            SELECT experiment_id FROM experiments WHERE name = 'KMeans Clustering Retraining'
                        )
                        AND r.status = 'FINISHED'
                )
                SELECT
                    run_uuid,
                    start_time,
                    status,
                    k_value,
                    silhouette_score
                FROM ranked_runs
                WHERE rank = 1
                ORDER BY start_time DESC;
            """
            
            # Use the psycopg3 connection pool (synchronous context manager)
            with db.pg_pool.connection() as conn:
                with conn.cursor() as cur:
                    cur.execute(query)
                    rows = cur.fetchall()
                    
                    # Get column names
                    colnames = [desc[0] for desc in cur.description]
                    
                    runs = []
                    for row in rows:
                        # Convert row to dict
                        row_dict = dict(zip(colnames, row))
                        
                        # Convert start_time from Unix timestamp (milliseconds) to datetime
                        start_time_ms = row_dict["start_time"]
                        if isinstance(start_time_ms, int):
                            start_time = datetime.fromtimestamp(start_time_ms / 1000.0)
                        else:
                            start_time = start_time_ms  # Already a datetime
                        
                        # Construct the model path from the start_time
                        date_str = start_time.strftime("%Y-%m-%d")
                        model_path = f"Pipelines/models/kmeans_model_{date_str}.joblib"
                        
                        run_data = {
                            "run_uuid": row_dict["run_uuid"],
                            "start_time": start_time,
                            "status": row_dict["status"],
                            "k_value": row_dict["k_value"],
                            "silhouette_score": row_dict["silhouette_score"],
                            "model_path": model_path  
                        }
                        runs.append(KMeansRun(**run_data))
                    
                    logger.info(f"Retrieved {len(runs)} K-means training runs with model paths")
                    return runs
                
        except Exception as e:
            logger.error(f"Error fetching K-means runs: {str(e)}")
            return []
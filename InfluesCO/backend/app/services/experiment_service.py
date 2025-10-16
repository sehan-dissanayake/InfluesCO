import logging
from typing import List, Optional
import asyncio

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
                SELECT
                    r.run_uuid,
                    r.start_time,
                    r.status,
                    p.value::INTEGER AS k_value,
                    m.value::FLOAT AS silhouette_score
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
                ORDER BY
                    r.start_time DESC;
            """
            
            # Use your existing connection pool pattern
            async with db.pg_pool.connection() as conn:
                rows = await conn.fetch(query)
                
                runs = []
                for row in rows:
                    # Construct the model path from the start_time
                    start_time = row["start_time"]
                    date_str = start_time.strftime("%Y-%m-%d")
                    model_path = f"Pipelines/models/kmeans_model_{date_str}.joblib"
                    
                    run_data = {
                        "run_uuid": row["run_uuid"],
                        "start_time": start_time,
                        "status": row["status"],
                        "k_value": row["k_value"],
                        "silhouette_score": row["silhouette_score"],
                        "model_path": model_path  
                    }
                    runs.append(KMeansRun(**run_data))
                
                logger.info(f"Retrieved {len(runs)} K-means training runs with model paths")
                return runs
                
        except Exception as e:
            logger.error(f"Error fetching K-means runs: {str(e)}")
            return []
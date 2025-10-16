import logging
from typing import Optional

from app.database import db
from app.models.accuracy import OverallAccuracy

logger = logging.getLogger(__name__)

class AccuracyService:
    """Service for retrieving prediction accuracy metrics"""
    
    @staticmethod
    async def get_overall_accuracy() -> Optional[OverallAccuracy]:
        """
        Calculates the overall average accuracy metrics from all channel predictions.
        Returns the average of subscriber_mape, subscriber_mae, view_mape, and view_mae
        across all channels that have accuracy metrics calculated.
        """
        try:
            if not db.client:
                logger.error("MongoDB client not available")
                return None
            
            # Get the database and collection
            database = db.client[db.client.get_default_database().name]
            predictions_collection = database["channel_predictions"]
            
            # Use aggregation pipeline to calculate averages
            pipeline = [
                {
                    "$match": {
                        "subscriber_mape": {"$exists": True},
                        "subscriber_mae": {"$exists": True},
                        "view_mape": {"$exists": True},
                        "view_mae": {"$exists": True}
                    }
                },
                {
                    "$group": {
                        "_id": None,
                        "avg_subscriber_mape": {"$avg": "$subscriber_mape"},
                        "avg_subscriber_mae": {"$avg": "$subscriber_mae"},
                        "avg_view_mape": {"$avg": "$view_mape"},
                        "avg_view_mae": {"$avg": "$view_mae"},
                        "total_channels": {"$sum": 1}
                    }
                }
            ]
            
            cursor = predictions_collection.aggregate(pipeline)
            results = await cursor.to_list(length=1)
            
            if not results or len(results) == 0:
                logger.warning("No channels with accuracy metrics found")
                return OverallAccuracy(
                    subscriber_mape=0.0,
                    subscriber_mae=0.0,
                    view_mape=0.0,
                    view_mae=0.0,
                    total_channels=0
                )
            
            result = results[0]
            
            # Round to 2 decimal places
            accuracy = OverallAccuracy(
                subscriber_mape=round(result["avg_subscriber_mape"], 2),
                subscriber_mae=round(result["avg_subscriber_mae"], 2),
                view_mape=round(result["avg_view_mape"], 2),
                view_mae=round(result["avg_view_mae"], 2),
                total_channels=result["total_channels"]
            )
            
            logger.info(f"Retrieved overall accuracy metrics for {accuracy.total_channels} channels")
            return accuracy
                
        except Exception as e:
            logger.error(f"Error getting overall accuracy: {str(e)}")
            return None

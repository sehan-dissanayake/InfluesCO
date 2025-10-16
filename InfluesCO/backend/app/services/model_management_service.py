import logging
from typing import Optional

from app.database import db
from app.models.model_management import ActivateModelRequest

logger = logging.getLogger(__name__)

class ModelManagementService:
    """Service for managing machine learning models"""
    
    @staticmethod
    async def set_active_kmeans_model(request: ActivateModelRequest) -> bool:
        """
        Sets the specified K-Means model as the active version.
        Uses MongoDB's upsert to create or update the configuration.
        """
        try:
            if not db.client:
                logger.error("MongoDB client not available")
                return False
            
            # Get the database and collection
            database = db.client[db.client.get_default_database().name]
            config_collection = database["system_config"]
            
            # Use update_one with upsert=True to create or update the document
            result = await config_collection.update_one(
                {"_id": "active_models"},
                {"$set": {"kmeans_model_path": request.model_path}},
                upsert=True
            )
            
            if result.acknowledged:
                logger.info(f"Successfully set active model to: {request.model_path}")
                return True
            else:
                logger.error("Failed to update active model - operation not acknowledged")
                return False
                
        except Exception as e:
            logger.error(f"Error setting active model: {str(e)}")
            return False
    
    @staticmethod
    async def get_active_kmeans_model() -> Optional[str]:
        """
        Gets the currently active K-Means model path.
        """
        try:
            if not db.client:
                logger.error("MongoDB client not available")
                return None
            
            # Get the database and collection
            database = db.client[db.client.get_default_database().name]
            config_collection = database["system_config"]
            
            # Find the active models configuration
            result = await config_collection.find_one({"_id": "active_models"})
            
            if result and "kmeans_model_path" in result:
                return result["kmeans_model_path"]
            else:
                logger.warning("No active model configuration found")
                return None
                
        except Exception as e:
            logger.error(f"Error getting active model: {str(e)}")
            return None
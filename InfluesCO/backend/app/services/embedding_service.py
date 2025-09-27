import logging
from typing import List
import asyncio
from sentence_transformers import SentenceTransformer

from app.config import settings

logger = logging.getLogger(__name__)


class EmbeddingService:
    """Local sentence transformer model for computing embeddings."""

    def __init__(self):
        self.model = None
        self.model_name = settings.hf_model
        logger.info(f"EmbeddingService initialized with model: {self.model_name}")

    def _load_model(self):
        """Load the model synchronously (called in thread pool)"""
        if self.model is None:
            logger.info(f"Loading model: {self.model_name}")
            self.model = SentenceTransformer(self.model_name)
            logger.info("Model loaded successfully")

    async def embed(self, text: str) -> List[float]:
        """Compute embedding for the given text"""
        try:
            # Load model if not already loaded (in thread pool to avoid blocking)
            if self.model is None:
                loop = asyncio.get_event_loop()
                await loop.run_in_executor(None, self._load_model)
            
            # Compute embedding in thread pool
            loop = asyncio.get_event_loop()
            embedding = await loop.run_in_executor(
                None, 
                lambda: self.model.encode(text, convert_to_tensor=False)
            )
            
            return embedding.tolist()
            
        except Exception as e:
            logger.error(f"Error computing embedding: {e}")
            raise RuntimeError(f"Embedding computation failed: {str(e)}")


embedding_service = EmbeddingService()




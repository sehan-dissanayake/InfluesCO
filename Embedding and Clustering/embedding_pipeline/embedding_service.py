"""
Local embedding service using sentence-transformers.
"""
import logging
from typing import List
import numpy as np
from sentence_transformers import SentenceTransformer
from config import Config

logger = logging.getLogger(__name__)


class EmbeddingService:
    """Service for generating embeddings using local sentence-transformer model."""
    
    def __init__(self):
        """Initialize the embedding model."""
        logger.info(f"Loading embedding model: {Config.EMBEDDING_MODEL_NAME}")
        try:
            self.model = SentenceTransformer(Config.EMBEDDING_MODEL_NAME)
            logger.info("Embedding model loaded successfully")
        except Exception as e:
            logger.error(f"Failed to load embedding model: {e}")
            raise
    
    def generate_embedding(self, text: str) -> List[float]:
        """
        Generate embedding for the given text.
        
        Args:
            text: Input text to embed
            
        Returns:
            Embedding vector as a list of floats
        """
        if not text or not text.strip():
            logger.warning("Empty text provided for embedding. Returning zero vector.")
            return [0.0] * Config.EMBEDDING_DIMENSION
        
        try:
            # Generate embedding
            embedding = self.model.encode(text, convert_to_tensor=False)
            
            # Convert to list and ensure it's the right dimension
            embedding_list = embedding.tolist() if isinstance(embedding, np.ndarray) else list(embedding)
            
            if len(embedding_list) != Config.EMBEDDING_DIMENSION:
                logger.warning(
                    f"Unexpected embedding dimension: {len(embedding_list)}, "
                    f"expected {Config.EMBEDDING_DIMENSION}"
                )
            
            return embedding_list
            
        except Exception as e:
            logger.error(f"Failed to generate embedding: {e}")
            raise
    
    def generate_embeddings_batch(self, texts: List[str]) -> List[List[float]]:
        """
        Generate embeddings for a batch of texts.
        
        Args:
            texts: List of input texts
            
        Returns:
            List of embedding vectors
        """
        try:
            # Filter out empty texts and track indices
            valid_texts = []
            valid_indices = []
            
            for idx, text in enumerate(texts):
                if text and text.strip():
                    valid_texts.append(text)
                    valid_indices.append(idx)
            
            if not valid_texts:
                logger.warning("No valid texts in batch. Returning zero vectors.")
                return [[0.0] * Config.EMBEDDING_DIMENSION] * len(texts)
            
            # Generate embeddings for valid texts
            embeddings = self.model.encode(valid_texts, convert_to_tensor=False, show_progress_bar=False)
            
            # Create result list with zero vectors for empty texts
            result = [[0.0] * Config.EMBEDDING_DIMENSION] * len(texts)
            result = [list(vec) for vec in result]  # Make mutable
            
            # Fill in valid embeddings
            for idx, embedding in zip(valid_indices, embeddings):
                result[idx] = embedding.tolist() if isinstance(embedding, np.ndarray) else list(embedding)
            
            return result
            
        except Exception as e:
            logger.error(f"Failed to generate batch embeddings: {e}")
            raise

import logging
from typing import List
import os
import asyncio
from dotenv import load_dotenv
from huggingface_hub import AsyncInferenceClient
logger = logging.getLogger(__name__)

# --- Configuration ---
load_dotenv()
HF_API_TOKEN = os.getenv("HF_API_TOKEN")
if not HF_API_TOKEN:
    raise ValueError("HF_API_TOKEN environment variable not set!")

class EmbeddingService:
    """
    Service to compute embeddings using the official Hugging Face InferenceClient.
    Includes retry logic to handle model cold start issues.
    """
    def __init__(self):
        self.model_name = "sentence-transformers/paraphrase-multilingual-mpnet-base-v2"
        self.client = AsyncInferenceClient(token=HF_API_TOKEN)
        self.max_retries = 3
        self.base_delay = 2  # seconds
        logger.info(f"EmbeddingService initialized with model: {self.model_name}")

    async def embed(self, text: str) -> List[float]:
        """
        Asynchronously computes an embedding for the given text.
        Includes retry logic to handle Hugging Face model cold start issues.
        """
        if not text or not text.strip():
            logger.warning("Embedding requested for empty text. Returning zero vector.")
            return [0.0] * 768

        for attempt in range(self.max_retries):
            try:
                logger.info(f"Embedding attempt {attempt + 1}/{self.max_retries} for text: {text[:50]}...")
                
                result = await self.client.feature_extraction(
                    text=text,
                    model=self.model_name
                )
                
                logger.info(f"Embedding successful on attempt {attempt + 1}")
                return result.tolist()

            except Exception as e:
                error_msg = str(e).lower()
                
                # Check if it's a cold start related error
                is_cold_start_error = any(keyword in error_msg for keyword in [
                    'loading', 'timeout', 'model is currently loading', 
                    'service unavailable', '503', '502', '504',
                    'internal server error', '500'
                ])
                
                if is_cold_start_error and attempt < self.max_retries - 1:
                    # Exponential backoff: 2s, 4s, 8s
                    delay = self.base_delay * (2 ** attempt)
                    logger.warning(
                        f"Cold start detected on attempt {attempt + 1}. "
                        f"Model likely sleeping. Retrying in {delay}s... Error: {e}"
                    )
                    await asyncio.sleep(delay)
                    continue
                else:
                    # Either not a cold start error, or we've exhausted retries
                    if attempt == self.max_retries - 1:
                        logger.error(
                            f"Embedding failed after {self.max_retries} attempts. "
                            f"Final error: {e}"
                        )
                    else:
                        logger.error(f"Non-cold-start error on attempt {attempt + 1}: {e}")
                    
                    raise RuntimeError(f"Embedding computation failed: {str(e)}")

        # This should never be reached, but just in case
        raise RuntimeError("Embedding computation failed: Maximum retries exceeded")

embedding_service = EmbeddingService()
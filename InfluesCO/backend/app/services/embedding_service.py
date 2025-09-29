import logging
from typing import List
import os
from dotenv import load_dotenv
# ✅ Import ONLY the client
from huggingface_hub import AsyncInferenceClient

# ❌ The problematic import for 'FeatureExtractionOutput' is now REMOVED.

logger = logging.getLogger(__name__)

# --- Configuration ---
load_dotenv()
HF_API_TOKEN = os.getenv("HF_API_TOKEN")
if not HF_API_TOKEN:
    raise ValueError("HF_API_TOKEN environment variable not set!")

class EmbeddingService:
    """
    Service to compute embeddings using the official Hugging Face InferenceClient.
    """
    def __init__(self):
        self.model_name = "sentence-transformers/paraphrase-multilingual-mpnet-base-v2"
        self.client = AsyncInferenceClient(token=HF_API_TOKEN)
        logger.info(f"EmbeddingService initialized with model: {self.model_name}")

    async def embed(self, text: str) -> List[float]:
        """
        Asynchronously computes an embedding for the given text.
        """
        if not text or not text.strip():
            logger.warning("Embedding requested for empty text. Returning zero vector.")
            return [0.0] * 768

        try:
            # ✅ The type hint on the 'result' variable is now REMOVED.
            # The code logic remains identical and correct.
            result = await self.client.feature_extraction(
                text=text,
                model=self.model_name
            )
            return result.tolist()

        except Exception as e:
            logger.error(f"Error computing embedding with InferenceClient: {e}")
            raise RuntimeError(f"Embedding computation failed: {str(e)}")

# Instantiate the service for your app to use
embedding_service = EmbeddingService()
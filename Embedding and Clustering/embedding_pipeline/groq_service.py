"""
Groq API service for generating influencer profiles.
"""
import time
import logging
from typing import Optional
from groq import Groq
from config import Config

logger = logging.getLogger(__name__)


class GroqService:
    """Service for interacting with Groq API."""
    
    def __init__(self):
        """Initialize Groq client."""
        self.client = Groq(api_key=Config.GROQ_API_KEY)
        self.model = Config.GROQ_MODEL
        logger.info(f"GroqService initialized with model: {self.model}")
    
    def generate_profile(self, channel_data: str, channel_id: str) -> Optional[str]:
        """
        Generate an influencer profile using Groq LLM.
        
        Args:
            channel_data: Formatted channel data string
            channel_id: Channel ID for logging purposes
            
        Returns:
            Generated profile text or None if failed
        """
        prompt = Config.GROQ_PROMPT_TEMPLATE.format(channel_data=channel_data)
        
        for attempt in range(Config.MAX_RETRIES):
            try:
                logger.info(f"Generating profile for {channel_id} (attempt {attempt + 1}/{Config.MAX_RETRIES})")
                
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=[
                        {
                            "role": "system",
                            "content": "You are an expert brand-marketing assistant specializing in influencer analysis."
                        },
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ],
                    temperature=0.3,  # Lower temperature for more consistent output
                    max_tokens=500,
                    top_p=1,
                    stream=False
                )
                
                profile = response.choices[0].message.content.strip()
                logger.info(f"Successfully generated profile for {channel_id}")
                return profile
                
            except Exception as e:
                error_msg = str(e).lower()
                
                # Check for rate limit errors
                if 'rate_limit' in error_msg or 'quota' in error_msg or '429' in error_msg:
                    logger.warning(f"Rate limit hit for {channel_id}: {e}")
                    raise RateLimitError(f"Rate limit exceeded: {e}")
                
                # Check for authentication errors
                if 'auth' in error_msg or '401' in error_msg or '403' in error_msg:
                    logger.error(f"Authentication error for {channel_id}: {e}")
                    raise AuthenticationError(f"Authentication failed: {e}")
                
                # Retry for other errors
                if attempt < Config.MAX_RETRIES - 1:
                    wait_time = Config.RETRY_DELAY * (2 ** attempt)  # Exponential backoff
                    logger.warning(
                        f"Error generating profile for {channel_id} on attempt {attempt + 1}. "
                        f"Retrying in {wait_time}s... Error: {e}"
                    )
                    time.sleep(wait_time)
                else:
                    logger.error(f"Failed to generate profile for {channel_id} after {Config.MAX_RETRIES} attempts: {e}")
                    return None
        
        return None


class RateLimitError(Exception):
    """Raised when Groq API rate limit is exceeded."""
    pass


class AuthenticationError(Exception):
    """Raised when Groq API authentication fails."""
    pass

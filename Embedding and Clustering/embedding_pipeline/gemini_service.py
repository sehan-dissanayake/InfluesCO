"""
Google Gemini service for generating influencer profiles.
"""
import logging
import os
import time
from typing import Optional
from google import genai
from google.genai import types

from config import Config

logger = logging.getLogger(__name__)


class GeminiService:
    """Service for interacting with Google Gemini API."""
    
    def __init__(self):
        """Initialize the Gemini client."""
        self.client = genai.Client(
            api_key=Config.GEMINI_API_KEY
        )
        self.model = Config.GEMINI_MODEL
        logger.info(f"Initialized Gemini client with model: {self.model}")
    
    def generate_profile(self, channel_data: dict) -> Optional[str]:
        """
        Generate an influencer profile using Gemini.
        
        Args:
            channel_data: Raw YouTube channel data from MongoDB
            
        Returns:
            Generated profile text or None if failed
        """
        prompt = Config.GEMINI_PROMPT_TEMPLATE.format(channel_data=channel_data)
        
        for attempt in range(Config.MAX_RETRIES):
            try:
                logger.info(f"Gemini generation attempt {attempt + 1}/{Config.MAX_RETRIES}")
                
                contents = [
                    types.Content(
                        role="user",
                        parts=[
                            types.Part.from_text(text=prompt),
                        ],
                    ),
                ]
                
                generate_content_config = types.GenerateContentConfig(
                    temperature=1,
                    top_p=0.95,
                    max_output_tokens=8192,
                )
                
                # Collect the full response
                response_text = ""
                for chunk in self.client.models.generate_content_stream(
                    model=self.model,
                    contents=contents,
                    config=generate_content_config,
                ):
                    response_text += chunk.text
                
                if response_text.strip():
                    logger.info(f"[OK] Generated profile ({len(response_text)} chars)")
                    return response_text.strip()
                else:
                    logger.warning("Empty response from Gemini")
                    
            except Exception as e:
                logger.error(f"Gemini API error (attempt {attempt + 1}): {e}")
                
                if attempt < Config.MAX_RETRIES - 1:
                    delay = Config.RETRY_DELAY * (2 ** attempt)  # Exponential backoff
                    logger.info(f"Retrying in {delay} seconds...")
                    time.sleep(delay)
                else:
                    logger.error("Max retries reached. Giving up.")
                    return None
        
        return None
    
    def test_connection(self) -> bool:
        """
        Test the Gemini API connection.
        
        Returns:
            True if connection successful, False otherwise
        """
        try:
            logger.info("Testing Gemini API connection...")
            
            contents = [
                types.Content(
                    role="user",
                    parts=[
                        types.Part.from_text(text="Hello, this is a test. Respond with 'OK'."),
                    ],
                ),
            ]
            
            generate_content_config = types.GenerateContentConfig(
                temperature=0,
                max_output_tokens=10,
            )
            
            response_text = ""
            for chunk in self.client.models.generate_content_stream(
                model=self.model,
                contents=contents,
                config=generate_content_config,
            ):
                response_text += chunk.text
            
            logger.info(f"[OK] Gemini API connection successful! Response: {response_text.strip()}")
            return True
            
        except Exception as e:
            logger.error(f"[X] Gemini API connection failed: {e}")
            return False

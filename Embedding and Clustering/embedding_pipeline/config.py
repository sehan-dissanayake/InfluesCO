"""
Configuration management for the embedding pipeline.
"""
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class Config:
    """Configuration class for the embedding pipeline."""
    
    # MongoDB Configuration
    MONGO_URI = os.getenv("MONGO_URI")
    MONGO_DB = "youtube_data"
    MONGO_COLLECTION = "channels"
    
    # PostgreSQL Configuration
    POSTGRE_URI = os.getenv("POSTGRE_URI")
    EMBEDDING_TABLE = "channel_embeddings_v6"
    
    # Google Gemini Configuration
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    GEMINI_MODEL = "gemini-2.0-flash-lite"
    
    # Embedding Model Configuration
    EMBEDDING_MODEL_NAME = "sentence-transformers/paraphrase-multilingual-mpnet-base-v2"
    EMBEDDING_DIMENSION = 768
    
    # Processing Configuration
    BATCH_SIZE = 10  # Process 10 channels at a time
    PROGRESS_FILE = "processing_progress.json"
    
    # Retry Configuration
    MAX_RETRIES = 3
    RETRY_DELAY = 5  # seconds
    
    # Gemini Prompt Template
    GEMINI_PROMPT_TEMPLATE = """You are an expert brand-marketing analyst specializing in influencer discovery and brand matching in the Sri Lankan market.

Your task is to transform YouTube channel metadata into a dense, keyword-rich profile optimized for embedding-based product-influencer matching. The output must be a single, compact paragraph that maximizes descriptive content density while eliminating all explanatory filler.

Use the YouTube v3 API data below as input. This data may include fields such as: title, description, tags, statistics, snippet, topicDetails, contentDetails, and brandingSettings.

Input data:
{channel_data}

Your goal: Create embeddings-optimized text for precise semantic matching between products and creators. Every word must carry descriptive weight about the channel, audience, or brand fit.

Pack into your analysis:

- Content identity: Specific niche, sub-categories, content formats, video types, recurring themes, production style, tone, pacing
- Audience profile: Age range, gender skew, socioeconomic level, geographic location, lifestyle type, interests, values, aspirations, consumption habits
- Language and culture: Primary language(s) used, cultural positioning, traditional versus modern orientation
- Engagement character: Community type, viewer relationship style, trust level, interaction patterns
- Brand alignment: Product categories fitting the content, lifestyle indicators visible in videos, natural sponsorship formats, purchasing power signals, specific brand types matching audience demographics
- Commercial fit: Integration styles that work, product verticals aligned with content themes, audience purchase intent areas

Critical rules:
- Write one continuous paragraph (150-200 words)
- Use ONLY English words in the output
- Eliminate ALL filler words: no "this creator," "the channel," "their audience," "they focus on," "content that," "videos about"
- Start directly with descriptive content: "Tech reviews smartphones budget Android Sinhala..."
- Use dense noun phrases and comma-separated descriptors
- Every word must describe niche, content type, audience trait, or brand category
- No explanatory language, no sentence padding, no transitional phrases
- Pack maximum semantic information into minimum words
- Think tags, not sentences—but maintain natural flow for embeddings
- Optimize for search: varied specific terms over generic categories

Output only the final dense profile paragraph in English, nothing else."""

    @classmethod
    def validate(cls):
        """Validate that all required configuration is present."""
        errors = []
        
        if not cls.MONGO_URI:
            errors.append("MONGO_URI is not set")
        if not cls.POSTGRE_URI:
            errors.append("POSTGRE_URI is not set")
        if not cls.GEMINI_API_KEY:
            errors.append("GEMINI_API_KEY is not set")
        
        if errors:
            raise ValueError(f"Configuration errors: {', '.join(errors)}")
        
        return True

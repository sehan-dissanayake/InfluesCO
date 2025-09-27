from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # JWT Configuration
    secret_key: str = "your-secret-key-here-change-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    # Database Configuration
    mongodb_url: str = "mongodb://localhost:27017"
    database_name: str = "influes_co"
    # Postgres / pgvector (accept both postgres_dsn and postgres_uri for compatibility)
    postgres_dsn: str | None = None
    postgres_uri: str | None = None
    embeddings_table: str = "channel_embeddings_v2"
    # Embedding strategy default
    default_embedding_strategy: str = "smoothed"  # raw | smoothed | graph
    
    # Google OAuth Configuration
    google_client_id: str
    google_client_secret: str
    google_redirect_uri: str = "http://127.0.0.1:8000/auth/google/callback"
    
    # CORS Configuration
    allowed_origins: str = "*"

    # Hugging Face Inference API
    hf_api_token: str | None = None
    hf_model: str = "sentence-transformers/paraphrase-multilingual-mpnet-base-v2"
    
    @property
    def allowed_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",")]
    
    @property
    def effective_postgres_dsn(self) -> str | None:
        """Get postgres DSN from either postgres_dsn or postgres_uri"""
        return self.postgres_dsn or self.postgres_uri
    
    class Config:
        env_file = ".env"


settings = Settings()

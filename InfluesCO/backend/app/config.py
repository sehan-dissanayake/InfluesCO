from pydantic import Field, field_validator
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # JWT Configuration
    secret_key: str = Field(min_length=32)
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    gemini_api_key: str | None = None
    gemini_model: str = Field(default="gemini-3.8-flash", pattern=r"^[a-z0-9.-]+$")

    @field_validator("secret_key")
    @classmethod
    def reject_example_secret(cls, value: str) -> str:
        if len(value.strip()) < 32 or value.lower().startswith(("your-secret", "change-me", "replace-me")):
            raise ValueError("Set SECRET_KEY to a randomly generated secret of at least 32 characters")
        return value
    
    # Database Configuration
    mongodb_url: str = "mongodb://localhost:27017"
    database_name: str = "influes_co"
    # Postgres / pgvector (accept both postgres_dsn and postgres_uri for compatibility)
    postgres_dsn: str | None = None
    postgres_uri: str | None = None
    # Updated to use new AI-enhanced embeddings table
    # To rollback to old table, change to: "channel_embeddings_v2"
    embeddings_table: str = "channel_embeddings_v6"
    # Embedding strategy default (v6 uses 'embedding' column)
    # Note: v6 only has 'embedding' column (all strategies map to same column)
    default_embedding_strategy: str = "raw"  # For v6, use 'raw' (which contains)
    
    # Google OAuth Configuration
    google_client_id: str
    google_client_secret: str
    google_redirect_uri: str
    
    # Frontend URL Configuration
    frontend_url: str
    
    # CORS Configuration
    allowed_origins: str = "*"

    # Hugging Face Inference API
    hf_api_token: str | None = None
    hf_model: str = "sentence-transformers/paraphrase-multilingual-mpnet-base-v2"
    
    # PayHere Payment Configuration
    payhere_merchant_id: str | None = None
    payhere_merchant_secret: str | None = None
    payhere_sandbox_mode: bool = True
    payhere_sandbox_url: str = "https://sandbox.payhere.lk/pay/checkout"
    payhere_live_url: str = "https://www.payhere.lk/pay/checkout"
    payhere_currency: str = "LKR"
    
    # PayHere Subscription Manager API
    payhere_app_id: str | None = None
    payhere_app_secret: str | None = None
    payhere_sandbox_api_url: str = "https://sandbox.payhere.lk/merchant/v1"
    payhere_live_api_url: str = "https://www.payhere.lk/merchant/v1"
    
    # Payment notification URLs (configured via environment variables)
    payhere_notify_url: str
    payhere_return_url: str
    payhere_cancel_url: str
    
    @property
    def payhere_checkout_url(self) -> str:
        """Get PayHere checkout URL based on sandbox mode"""
        return self.payhere_sandbox_url if self.payhere_sandbox_mode else self.payhere_live_url
    
    @property
    def payhere_api_base_url(self) -> str:
        """Get PayHere API base URL based on sandbox mode"""
        return self.payhere_sandbox_api_url if self.payhere_sandbox_mode else self.payhere_live_api_url
    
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

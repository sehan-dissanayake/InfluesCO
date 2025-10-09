from .auth import router as auth_router
from .recommendations import router as recommendations_router
from .payments import router as payments_router
from .channels import router as channels_router

__all__ = ["auth_router", "recommendations_router", "payments_router", "channels_router"]

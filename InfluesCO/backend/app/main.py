from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging
from contextlib import asynccontextmanager

from app.config import settings
from app.database import db
from app.routes import auth_router, recommendations_router, payments_router, channels_router, models_router
from app.routes.saved_searches import router as saved_searches_router
from app.routes.saved_influencers import router as saved_influencers_router
from app.routes.activity import router as activity_router
from app.routes.dashboard import router as dashboard_router
from app.routes.experiments import router as experiments_router
from app.routes.accuracy import router as accuracy_router
from app.routes.admin import router as admin_router
from app.routes.product_refinement import router as product_refinement_router


# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Handle application startup and shutdown"""
    # Startup
    logger.info("Starting InfluesCO Backend...")
    try:
        await db.connect_db()
        logger.info("Database connected successfully")
    except Exception as e:
        logger.error(f"Failed to connect to database: {e}")
        raise e
    
    yield
    
    # Shutdown
    logger.info("Shutting down InfluesCO Backend...")
    await db.close_db()


# Create FastAPI application
app = FastAPI(
    title="InfluesCO API",
    description="A data-driven platform for finding ideal YouTube influencers for brand campaigns in Sri Lanka",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list + ["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(recommendations_router)
app.include_router(payments_router)
app.include_router(channels_router)
app.include_router(models_router)
app.include_router(saved_searches_router)
app.include_router(saved_influencers_router)
app.include_router(activity_router)
app.include_router(dashboard_router)
app.include_router(experiments_router)
app.include_router(accuracy_router)
app.include_router(admin_router)
app.include_router(product_refinement_router)

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"Global exception: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"}
    )

# Root endpoint
@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Welcome to InfluesCO API",
        "description": "A data-driven platform for finding ideal YouTube influencers for brand campaigns in Sri Lanka",
        "version": "1.0.0",
        "docs": "/docs",
        "redoc": "/redoc"
    }

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "database": "connected" if db.client else "disconnected"
    }

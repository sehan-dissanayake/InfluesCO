from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.auth import router as auth_router
from app.core.database import connect_to_mongo, close_mongo_connection

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_to_mongo()
    yield
    # Shutdown
    await close_mongo_connection()

app = FastAPI(
    title="InfluesCO API",
    description="API for InfluesCO - A platform to find ideal YouTube influencers for brand campaigns in Sri Lanka",
    version="0.1.0",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Frontend origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Access-Control-Allow-Origin"]
)

# Include routers
app.include_router(auth_router, prefix="/api")

@app.get("/")
async def root():
    return {"message": "Welcome to InfluesCO API"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
import pytest
import asyncio
from httpx import AsyncClient
from fastapi.testclient import TestClient

from app.main import app
from app.database import db
from app.services.auth_service import AuthService


# Test configuration
TEST_DATABASE_NAME = "influes_co_test"


@pytest.fixture(scope="session")
def event_loop():
    """Create an instance of the default event loop for the test session."""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture(scope="session")
async def setup_database():
    """Set up test database"""
    # Override database name for testing
    from app.config import settings
    original_db_name = settings.database_name
    settings.database_name = TEST_DATABASE_NAME
    
    # Connect to test database
    await db.connect_db()
    
    yield
    
    # Cleanup: Drop test database
    await db.client.drop_database(TEST_DATABASE_NAME)
    await db.close_db()
    
    # Restore original database name
    settings.database_name = original_db_name


@pytest.fixture
async def client(setup_database):
    """Create test client"""
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac


@pytest.fixture
async def test_user():
    """Create a test user"""
    user = await AuthService.create_user(
        email="test@example.com",
        password="testpassword123",
        full_name="Test User",
        role="brand"
    )
    yield user
    

@pytest.fixture
async def test_admin():
    """Create a test admin user"""
    admin = await AuthService.create_user(
        email="admin@example.com",
        password="adminpassword123",
        full_name="Admin User",
        role="admin"
    )
    yield admin


@pytest.fixture
async def auth_headers(test_user):
    """Get auth headers for test user"""
    token = await AuthService.create_user_token(test_user)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
async def admin_headers(test_admin):
    """Get auth headers for test admin"""
    token = await AuthService.create_user_token(test_admin)
    return {"Authorization": f"Bearer {token}"}

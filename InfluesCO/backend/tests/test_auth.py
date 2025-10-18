"""
Authentication and Authorization Tests
Tests for user registration, login, JWT tokens, and role-based access control
"""
import pytest
from httpx import AsyncClient
from datetime import datetime, timedelta


@pytest.mark.unit
class TestAuthEndpoints:
    """Test authentication endpoints"""
    
    async def test_register_brand_user(self, client: AsyncClient):
        """Test brand user registration"""
        import random
        user_data = {
            "email": f"newbrand_{random.randint(10000, 99999)}@example.com",
            "password": "password123",
            "full_name": "New Brand User"
        }
        
        response = await client.post("/auth/register", json=user_data)
        assert response.status_code == 201
        
        data = response.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
        assert data["user"]["email"] == user_data["email"]
        assert data["user"]["role"] == "brand"
    
    async def test_register_invalid_email(self, client: AsyncClient):
        """Test registration with invalid email format"""
        user_data = {
            "email": "invalid-email",
            "password": "password123",
            "full_name": "Test User"
        }
        
        response = await client.post("/auth/register", json=user_data)
        assert response.status_code == 422  # Validation error


@pytest.mark.security
class TestAuthSecurity:
    """Security-focused authentication tests"""
    
    async def test_invalid_token_format(self, client: AsyncClient):
        """Test authentication with invalid token format"""
        headers = {"Authorization": "Bearer invalid.token.format"}
        response = await client.get("/auth/me", headers=headers)
        assert response.status_code == 401
    
    async def test_sql_injection_in_email(self, client: AsyncClient, malicious_inputs):
        """Test SQL injection attempts in email field"""
        for payload in malicious_inputs["sql_injection"]:
            login_data = {
                "email": payload,
                "password": "password123"
            }
            response = await client.post("/auth/login/brand", json=login_data)
            # Should not crash and should return 401 or 422
            assert response.status_code in [401, 422]
    
    async def test_xss_in_full_name(self, client: AsyncClient, malicious_inputs):
        """Test XSS attempts in full name field"""
        for payload in malicious_inputs["xss"]:
            user_data = {
                "email": f"test_{abs(hash(payload))}@example.com",
                "password": "password123",
                "full_name": payload
            }
            response = await client.post("/auth/register", json=user_data)
            # Should either sanitize or reject
            if response.status_code == 201:
                data = response.json()
                # Check that XSS payload is escaped or sanitized
                assert "<script>" not in data["user"]["full_name"]


@pytest.mark.integration
class TestSystemEndpoints:
    """Test system endpoints"""
    
    @pytest.mark.asyncio
    async def test_root_endpoint(self, client: AsyncClient):
        """Test root endpoint"""
        response = await client.get("/")
        assert response.status_code == 200
        
        data = response.json()
        assert "message" in data
        assert "InfluesCO" in data["message"]
    
    @pytest.mark.asyncio
    async def test_health_check(self, client: AsyncClient):
        """Test health check endpoint"""
        response = await client.get("/health")
        assert response.status_code == 200
        
        data = response.json()
        assert data["status"] == "healthy"

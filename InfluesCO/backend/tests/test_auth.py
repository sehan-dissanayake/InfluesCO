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
    
    async def test_register_duplicate_email(self, client: AsyncClient, test_user):
        """Test registration with duplicate email"""
        user_data = {
            "email": test_user.email,
            "password": "password123",
            "full_name": "Duplicate User"
        }
        
        response = await client.post("/auth/register", json=user_data)
        assert response.status_code == 400
    
    async def test_register_invalid_email(self, client: AsyncClient):
        """Test registration with invalid email format"""
        user_data = {
            "email": "invalid-email",
            "password": "password123",
            "full_name": "Test User"
        }
        
        response = await client.post("/auth/register", json=user_data)
        assert response.status_code == 422  # Validation error
    
    async def test_login_brand_user(self, client: AsyncClient, test_user):
        """Test brand user login"""
        login_data = {
            "email": test_user.email,
            "password": "testpassword123"
        }
        
        response = await client.post("/auth/login/brand", json=login_data)
        assert response.status_code == 200
        
        data = response.json()
        assert "access_token" in data
        assert data["user"]["email"] == test_user.email
        assert data["user"]["role"] == "brand"
    
    async def test_login_admin_user(self, client: AsyncClient, test_admin):
        """Test admin user login"""
        login_data = {
            "email": test_admin.email,
            "password": "adminpassword123"
        }
        
        response = await client.post("/auth/login/admin", json=login_data)
        assert response.status_code == 200
        
        data = response.json()
        assert "access_token" in data
        assert data["user"]["email"] == test_admin.email
        assert data["user"]["role"] == "admin"
    
    async def test_login_wrong_credentials(self, client: AsyncClient, test_user):
        """Test login with wrong credentials"""
        login_data = {
            "email": test_user.email,
            "password": "wrongpassword"
        }
        
        response = await client.post("/auth/login/brand", json=login_data)
        assert response.status_code == 401
    
    async def test_login_brand_as_admin(self, client: AsyncClient, test_user):
        """Test brand user trying to login as admin"""
        login_data = {
            "email": test_user.email,
            "password": "testpassword123"
        }
        
        response = await client.post("/auth/login/admin", json=login_data)
        assert response.status_code == 403
    
    async def test_login_nonexistent_user(self, client: AsyncClient):
        """Test login with non-existent user"""
        login_data = {
            "email": "nonexistent@example.com",
            "password": "password123"
        }
        
        response = await client.post("/auth/login/brand", json=login_data)
        assert response.status_code == 401
    
    async def test_get_current_user(self, client: AsyncClient, auth_headers):
        """Test getting current user info"""
        response = await client.get("/auth/me", headers=auth_headers)
        assert response.status_code == 200
        
        data = response.json()
        assert "email" in data
        assert "role" in data
    
    async def test_get_brand_profile(self, client: AsyncClient, auth_headers):
        """Test getting brand user profile"""
        response = await client.get("/auth/brand/profile", headers=auth_headers)
        assert response.status_code == 200
    
    async def test_get_admin_profile(self, client: AsyncClient, admin_headers):
        """Test getting admin user profile"""
        response = await client.get("/auth/admin/profile", headers=admin_headers)
        assert response.status_code == 200
    
    async def test_brand_access_admin_endpoint(self, client: AsyncClient, auth_headers):
        """Test brand user trying to access admin endpoint"""
        response = await client.get("/auth/admin/profile", headers=auth_headers)
        assert response.status_code == 403
    
    async def test_unauthorized_access(self, client: AsyncClient):
        """Test unauthorized access to protected endpoint"""
        response = await client.get("/auth/me")
        assert response.status_code == 401


@pytest.mark.security
class TestAuthSecurity:
    """Security-focused authentication tests"""
    
    async def test_invalid_token_format(self, client: AsyncClient):
        """Test authentication with invalid token format"""
        headers = {"Authorization": "Bearer invalid.token.format"}
        response = await client.get("/auth/me", headers=headers)
        assert response.status_code == 401
    
    async def test_missing_bearer_prefix(self, client: AsyncClient, auth_headers):
        """Test authentication with missing Bearer prefix"""
        token = auth_headers["Authorization"].replace("Bearer ", "")
        headers = {"Authorization": token}
        response = await client.get("/auth/me", headers=headers)
        assert response.status_code == 401
    
    async def test_empty_token(self, client: AsyncClient):
        """Test authentication with empty token"""
        headers = {"Authorization": "Bearer "}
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

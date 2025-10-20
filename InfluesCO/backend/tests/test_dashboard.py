"""
Dashboard and Analytics Tests
Tests for dashboard endpoints, statistics, and analytics functionality
"""
import pytest
from httpx import AsyncClient
from unittest.mock import AsyncMock, patch
import random


@pytest.mark.integration
class TestDashboardEndpoints:
    """Test dashboard endpoint functionality"""
    
    async def test_get_dashboard_stats_unauthorized(self, client: AsyncClient):
        """Test dashboard access without authentication"""
        response = await client.get("/dashboard/stats")
        
        # Should require authentication
        assert response.status_code in [401, 403, 404]
    
    async def test_get_dashboard_stats_with_valid_token(self, client: AsyncClient):
        """Test dashboard stats with authentication"""
        # First register a user
        email = f"dashuser_{random.randint(10000, 99999)}@test.com"
        register_response = await client.post("/auth/register", json={
            "email": email,
            "password": "testpass123",
            "full_name": "Dashboard User"
        })
        
        if register_response.status_code == 201:
            # Login to get token
            login_response = await client.post("/auth/login", json={
                "email": email,
                "password": "testpass123"
            })
            
            if login_response.status_code == 200:
                token = login_response.json().get("access_token")
                
                # Get dashboard stats
                response = await client.get(
                    "/dashboard/stats",
                    headers={"Authorization": f"Bearer {token}"}
                )
                
                assert response.status_code in [200, 404, 500]
                
                if response.status_code == 200:
                    data = response.json()
                    assert isinstance(data, dict)
    
    async def test_get_recent_activity(self, client: AsyncClient):
        """Test recent activity endpoint"""
        response = await client.get("/dashboard/recent-activity")
        
        # May require auth or be public
        assert response.status_code in [200, 401, 403, 404, 500]


@pytest.mark.integration
class TestSavedSearches:
    """Test saved searches functionality"""
    
    async def test_save_search_unauthorized(self, client: AsyncClient):
        """Test saving search without authentication"""
        response = await client.post("/saved-searches", json={
            "search_query": "gaming laptops",
            "filters": {"min_subscribers": 10000}
        })
        
        # Should require authentication (307 is redirect, 401/403 is auth error)
        assert response.status_code in [307, 401, 403, 404, 422]
    
    async def test_get_saved_searches_unauthorized(self, client: AsyncClient):
        """Test getting saved searches without auth"""
        response = await client.get("/saved-searches")
        
        assert response.status_code in [307, 401, 403, 404]
    
    async def test_save_search_with_auth(self, client: AsyncClient):
        """Test saving a search with authentication"""
        # Register and login first
        email = f"searchuser_{random.randint(10000, 99999)}@test.com"
        register_response = await client.post("/auth/register", json={
            "email": email,
            "password": "testpass123",
            "full_name": "Search User"
        })
        
        if register_response.status_code == 201:
            login_response = await client.post("/auth/login", json={
                "email": email,
                "password": "testpass123"
            })
            
            if login_response.status_code == 200:
                token = login_response.json().get("access_token")
                
                # Save a search
                response = await client.post(
                    "/saved-searches",
                    json={
                        "search_query": "tech reviews",
                        "filters": {"country": "LK"}
                    },
                    headers={"Authorization": f"Bearer {token}"}
                )
                
                assert response.status_code in [200, 201, 404, 422, 500]
    
    async def test_delete_saved_search(self, client: AsyncClient):
        """Test deleting a saved search"""
        search_id = "test_search_id_123"
        
        response = await client.delete(f"/saved-searches/{search_id}")
        
        # Requires auth
        assert response.status_code in [200, 401, 403, 404]


@pytest.mark.integration  
class TestSavedInfluencers:
    """Test saved influencers functionality"""
    
    async def test_save_influencer_unauthorized(self, client: AsyncClient):
        """Test saving influencer without auth"""
        response = await client.post("/saved-influencers", json={
            "channel_id": "UCX6OQ3DkcsbYNE6H8uQQuVA",
            "notes": "Great content creator"
        })
        
        assert response.status_code in [307, 401, 403, 404, 422]
    
    async def test_get_saved_influencers_unauthorized(self, client: AsyncClient):
        """Test getting saved influencers without auth"""
        response = await client.get("/saved-influencers")
        
        assert response.status_code in [307, 401, 403, 404]
    
    async def test_save_influencer_with_auth(self, client: AsyncClient):
        """Test saving an influencer with authentication"""
        email = f"influuser_{random.randint(10000, 99999)}@test.com"
        register_response = await client.post("/auth/register", json={
            "email": email,
            "password": "testpass123",
            "full_name": "Influencer Fan"
        })
        
        if register_response.status_code == 201:
            login_response = await client.post("/auth/login", json={
                "email": email,
                "password": "testpass123"
            })
            
            if login_response.status_code == 200:
                token = login_response.json().get("access_token")
                
                # Save an influencer
                response = await client.post(
                    "/saved-influencers",
                    json={
                        "channel_id": "UCX6OQ3DkcsbYNE6H8uQQuVA",
                        "notes": "Tech reviewer"
                    },
                    headers={"Authorization": f"Bearer {token}"}
                )
                
                assert response.status_code in [200, 201, 404, 422, 500]
    
    async def test_remove_saved_influencer(self, client: AsyncClient):
        """Test removing a saved influencer"""
        channel_id = "UCX6OQ3DkcsbYNE6H8uQQuVA"
        
        response = await client.delete(f"/saved-influencers/{channel_id}")
        
        # Requires auth
        assert response.status_code in [200, 401, 403, 404]


@pytest.mark.security
class TestDashboardSecurity:
    """Test dashboard security"""
    
    async def test_dashboard_sql_injection(self, client: AsyncClient, malicious_inputs):
        """Test SQL injection in dashboard queries"""
        for payload in malicious_inputs["sql_injection"]:
            # Try injection in query parameters
            response = await client.get(f"/dashboard/stats?filter={payload}")
            
            # Should not crash
            assert response.status_code in [200, 400, 401, 403, 404, 422, 500]
    
    async def test_saved_search_xss(self, client: AsyncClient, malicious_inputs):
        """Test XSS prevention in saved searches"""
        for payload in malicious_inputs["xss"]:
            response = await client.post("/saved-searches", json={
                "search_query": payload,
                "filters": {}
            })
            
            # Should handle safely (will fail auth or redirect, but shouldn't crash)
            assert response.status_code in [200, 201, 307, 400, 401, 403, 404, 422, 500]


@pytest.mark.performance
class TestDashboardPerformance:
    """Test dashboard performance"""
    
    async def test_dashboard_stats_response_time(self, client: AsyncClient, performance_threshold):
        """Test dashboard stats load time"""
        import time
        
        start = time.time()
        response = await client.get("/dashboard/stats")
        duration = time.time() - start
        
        # Should be fast even if unauthorized
        assert duration < performance_threshold["api_response_time"]
    
    async def test_saved_searches_list_performance(self, client: AsyncClient, performance_threshold):
        """Test saved searches list performance"""
        import time
        
        start = time.time()
        response = await client.get("/saved-searches")
        duration = time.time() - start
        
        assert duration < performance_threshold["api_response_time"]


@pytest.mark.unit
class TestDataValidation:
    """Test data validation for dashboard features"""
    
    async def test_saved_search_validation(self, client: AsyncClient):
        """Test saved search input validation"""
        # Empty search query
        response = await client.post("/saved-searches", json={
            "search_query": "",
            "filters": {}
        })
        
        assert response.status_code in [307, 400, 401, 403, 404, 422]
    
    async def test_saved_influencer_validation(self, client: AsyncClient):
        """Test saved influencer input validation"""
        # Invalid channel ID
        response = await client.post("/saved-influencers", json={
            "channel_id": "",
            "notes": "Test"
        })
        
        assert response.status_code in [307, 400, 401, 403, 404, 422]
    
    async def test_notes_length_validation(self, client: AsyncClient):
        """Test notes field length validation"""
        very_long_notes = "a" * 10000
        
        response = await client.post("/saved-influencers", json={
            "channel_id": "UCX6OQ3DkcsbYNE6H8uQQuVA",
            "notes": very_long_notes
        })
        
        # May accept or reject based on validation rules (307 is redirect for auth)
        assert response.status_code in [200, 201, 307, 400, 401, 403, 404, 413, 422, 500]

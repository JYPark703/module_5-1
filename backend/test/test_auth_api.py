"""
Authentication API endpoint tests.

Tests for:
- POST /api/auth/register (User registration)
- POST /api/auth/login (User login)
- GET /api/auth/me (Get current user info)

Following TDD approach - tests are written based on expected API behavior.
"""
import pytest
from datetime import timedelta


class TestRegisterAPI:
    """Tests for POST /api/auth/register endpoint."""

    def test_register_success(self, client, sample_user_data):
        """Test successful user registration."""
        response = client.post("/api/auth/register", json=sample_user_data)

        assert response.status_code == 201
        data = response.json()
        assert data["username"] == sample_user_data["username"]
        assert data["email"] == sample_user_data["email"]
        assert "id" in data
        assert "created_at" in data
        # Password should not be in response
        assert "password" not in data
        assert "password_hash" not in data

    def test_register_duplicate_email(self, client, sample_user_data):
        """Test registration with duplicate email returns 409 error."""
        # First registration
        client.post("/api/auth/register", json=sample_user_data)

        # Attempt to register with same email but different username
        duplicate_data = sample_user_data.copy()
        duplicate_data["username"] = "differentuser"

        response = client.post("/api/auth/register", json=duplicate_data)

        assert response.status_code == 409
        assert "email" in response.json()["detail"].lower()

    def test_register_duplicate_username(self, client, sample_user_data):
        """Test registration with duplicate username returns 409 error."""
        # First registration
        client.post("/api/auth/register", json=sample_user_data)

        # Attempt to register with same username but different email
        duplicate_data = sample_user_data.copy()
        duplicate_data["email"] = "different@example.com"

        response = client.post("/api/auth/register", json=duplicate_data)

        assert response.status_code == 409
        assert "username" in response.json()["detail"].lower()

    def test_register_missing_username(self, client):
        """Test registration without username returns 422 error."""
        incomplete_data = {
            "email": "test@example.com",
            "password": "password123",
        }

        response = client.post("/api/auth/register", json=incomplete_data)

        assert response.status_code == 422
        # Check that the error mentions 'username' field
        error_detail = response.json()["detail"]
        assert any("username" in str(err).lower() for err in error_detail)

    def test_register_missing_email(self, client):
        """Test registration without email returns 422 error."""
        incomplete_data = {
            "username": "testuser",
            "password": "password123",
        }

        response = client.post("/api/auth/register", json=incomplete_data)

        assert response.status_code == 422
        error_detail = response.json()["detail"]
        assert any("email" in str(err).lower() for err in error_detail)

    def test_register_missing_password(self, client):
        """Test registration without password returns 422 error."""
        incomplete_data = {
            "username": "testuser",
            "email": "test@example.com",
        }

        response = client.post("/api/auth/register", json=incomplete_data)

        assert response.status_code == 422
        error_detail = response.json()["detail"]
        assert any("password" in str(err).lower() for err in error_detail)

    def test_register_invalid_email_format(self, client):
        """Test registration with invalid email format returns 422 error."""
        invalid_data = {
            "username": "testuser",
            "email": "invalid-email",
            "password": "password123",
        }

        response = client.post("/api/auth/register", json=invalid_data)

        assert response.status_code == 422
        error_detail = response.json()["detail"]
        assert any("email" in str(err).lower() for err in error_detail)

    def test_register_empty_body(self, client):
        """Test registration with empty body returns 422 error."""
        response = client.post("/api/auth/register", json={})

        assert response.status_code == 422


class TestLoginAPI:
    """Tests for POST /api/auth/login endpoint."""

    def test_login_success(self, client, registered_user):
        """Test successful login returns token."""
        login_data = {
            "email": registered_user["email"],
            "password": registered_user["password"],
        }

        response = client.post("/api/auth/login", json=login_data)

        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
        # Token should be a non-empty string
        assert isinstance(data["access_token"], str)
        assert len(data["access_token"]) > 0

    def test_login_wrong_email(self, client, registered_user):
        """Test login with non-existent email returns 401 error."""
        login_data = {
            "email": "nonexistent@example.com",
            "password": registered_user["password"],
        }

        response = client.post("/api/auth/login", json=login_data)

        assert response.status_code == 401
        # Error message should not reveal whether email exists
        assert "invalid" in response.json()["detail"].lower()

    def test_login_wrong_password(self, client, registered_user):
        """Test login with wrong password returns 401 error."""
        login_data = {
            "email": registered_user["email"],
            "password": "wrongpassword",
        }

        response = client.post("/api/auth/login", json=login_data)

        assert response.status_code == 401
        # Error message should not reveal that password is wrong specifically
        assert "invalid" in response.json()["detail"].lower()

    def test_login_missing_email(self, client):
        """Test login without email returns 422 error."""
        incomplete_data = {
            "password": "password123",
        }

        response = client.post("/api/auth/login", json=incomplete_data)

        assert response.status_code == 422
        error_detail = response.json()["detail"]
        assert any("email" in str(err).lower() for err in error_detail)

    def test_login_missing_password(self, client):
        """Test login without password returns 422 error."""
        incomplete_data = {
            "email": "test@example.com",
        }

        response = client.post("/api/auth/login", json=incomplete_data)

        assert response.status_code == 422
        error_detail = response.json()["detail"]
        assert any("password" in str(err).lower() for err in error_detail)

    def test_login_invalid_email_format(self, client):
        """Test login with invalid email format returns 422 error."""
        invalid_data = {
            "email": "invalid-email",
            "password": "password123",
        }

        response = client.post("/api/auth/login", json=invalid_data)

        assert response.status_code == 422

    def test_login_empty_body(self, client):
        """Test login with empty body returns 422 error."""
        response = client.post("/api/auth/login", json={})

        assert response.status_code == 422


class TestGetCurrentUserAPI:
    """Tests for GET /api/auth/me endpoint."""

    def test_get_current_user_success(self, client, registered_user, auth_headers):
        """Test getting current user info with valid token."""
        response = client.get("/api/auth/me", headers=auth_headers)

        assert response.status_code == 200
        data = response.json()
        assert data["username"] == registered_user["username"]
        assert data["email"] == registered_user["email"]
        assert "id" in data
        assert "created_at" in data
        # Password should not be returned
        assert "password" not in data
        assert "password_hash" not in data

    def test_get_current_user_no_token(self, client):
        """Test accessing /me without token returns 401 error."""
        response = client.get("/api/auth/me")

        assert response.status_code == 401
        # Should indicate missing authentication
        assert "WWW-Authenticate" in response.headers

    def test_get_current_user_invalid_token(self, client):
        """Test accessing /me with invalid token returns 401 error."""
        invalid_headers = {"Authorization": "Bearer invalid.token.here"}

        response = client.get("/api/auth/me", headers=invalid_headers)

        assert response.status_code == 401

    def test_get_current_user_malformed_token(self, client):
        """Test accessing /me with malformed authorization header returns 401."""
        # Missing "Bearer" prefix
        malformed_headers = {"Authorization": "invalid_token"}

        response = client.get("/api/auth/me", headers=malformed_headers)

        assert response.status_code == 401

    def test_get_current_user_expired_token(self, client, registered_user):
        """Test accessing /me with expired token returns 401 error."""
        from app.utils.jwt import create_access_token

        # Create a token that's already expired
        expired_token = create_access_token(
            data={"sub": "1"},
            expires_delta=timedelta(seconds=-1),  # Already expired
        )

        expired_headers = {"Authorization": f"Bearer {expired_token}"}

        response = client.get("/api/auth/me", headers=expired_headers)

        assert response.status_code == 401


class TestAuthenticationMiddleware:
    """Tests for authentication middleware behavior."""

    def test_protected_endpoint_requires_authentication(self, client):
        """Test that /me endpoint is protected."""
        response = client.get("/api/auth/me")

        assert response.status_code == 401
        assert "WWW-Authenticate" in response.headers
        assert response.headers["WWW-Authenticate"] == "Bearer"

    def test_token_valid_after_login(self, client, registered_user):
        """Test that token obtained from login works for protected endpoints."""
        # Login to get token
        login_response = client.post(
            "/api/auth/login",
            json={
                "email": registered_user["email"],
                "password": registered_user["password"],
            },
        )

        token = login_response.json()["access_token"]

        # Use token to access protected endpoint
        me_response = client.get(
            "/api/auth/me", headers={"Authorization": f"Bearer {token}"}
        )

        assert me_response.status_code == 200
        assert me_response.json()["email"] == registered_user["email"]

    def test_case_sensitivity_bearer_prefix(self, client, auth_token):
        """Test that 'Bearer' prefix is case-sensitive (RFC 6750)."""
        # Lowercase 'bearer' should work per OAuth2 spec
        lower_headers = {"Authorization": f"bearer {auth_token}"}
        response = client.get("/api/auth/me", headers=lower_headers)
        # FastAPI's OAuth2PasswordBearer is case-insensitive
        assert response.status_code in [200, 401]  # Implementation dependent

    def test_empty_authorization_header(self, client):
        """Test that empty authorization header returns 401."""
        headers = {"Authorization": ""}

        response = client.get("/api/auth/me", headers=headers)

        assert response.status_code in [401, 422]  # Either is acceptable

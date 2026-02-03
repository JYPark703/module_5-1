"""
Authentication middleware and dependency tests.

Tests for:
- get_current_user dependency
- OAuth2PasswordBearer token extraction
"""
import pytest
from datetime import timedelta
from fastapi import HTTPException
from unittest.mock import MagicMock, patch


class TestGetCurrentUserDependency:
    """Tests for get_current_user dependency function."""

    def test_get_current_user_with_valid_token(self, client, registered_user, auth_token):
        """Test that get_current_user returns user with valid token."""
        response = client.get(
            "/api/auth/me", headers={"Authorization": f"Bearer {auth_token}"}
        )

        assert response.status_code == 200
        data = response.json()
        assert data["email"] == registered_user["email"]
        assert data["username"] == registered_user["username"]

    def test_get_current_user_with_invalid_token_format(self, client):
        """Test that invalid token format raises 401."""
        response = client.get(
            "/api/auth/me", headers={"Authorization": "Bearer not.a.valid.jwt"}
        )

        assert response.status_code == 401

    def test_get_current_user_with_no_subject_in_token(self, client, registered_user):
        """Test that token without 'sub' claim raises 401."""
        from app.utils.jwt import SECRET_KEY, ALGORITHM
        from jose import jwt
        from datetime import datetime, timezone

        # Create token without 'sub' claim
        token_data = {
            "exp": datetime.now(timezone.utc) + timedelta(hours=1),
        }
        token = jwt.encode(token_data, SECRET_KEY, algorithm=ALGORITHM)

        response = client.get(
            "/api/auth/me", headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 401

    def test_get_current_user_with_invalid_user_id(self, client, registered_user):
        """Test that token with non-numeric user_id raises 401."""
        from app.utils.jwt import SECRET_KEY, ALGORITHM
        from jose import jwt
        from datetime import datetime, timezone

        # Create token with non-numeric 'sub'
        token_data = {
            "sub": "not_a_number",
            "exp": datetime.now(timezone.utc) + timedelta(hours=1),
        }
        token = jwt.encode(token_data, SECRET_KEY, algorithm=ALGORITHM)

        response = client.get(
            "/api/auth/me", headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 401

    def test_get_current_user_with_nonexistent_user(self, client, registered_user):
        """Test that token for non-existent user raises 401."""
        from app.utils.jwt import SECRET_KEY, ALGORITHM
        from jose import jwt
        from datetime import datetime, timezone

        # Create token with user_id that doesn't exist
        token_data = {
            "sub": "99999",  # Non-existent user ID
            "exp": datetime.now(timezone.utc) + timedelta(hours=1),
        }
        token = jwt.encode(token_data, SECRET_KEY, algorithm=ALGORITHM)

        response = client.get(
            "/api/auth/me", headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 401

    def test_get_current_user_with_expired_token(self, client, registered_user):
        """Test that expired token raises 401."""
        from app.utils.jwt import create_access_token

        # Get user_id from database (we need to register first)
        # This is already handled by registered_user fixture
        # Create an expired token
        expired_token = create_access_token(
            data={"sub": "1"}, expires_delta=timedelta(seconds=-1)
        )

        response = client.get(
            "/api/auth/me", headers={"Authorization": f"Bearer {expired_token}"}
        )

        assert response.status_code == 401


class TestOAuth2PasswordBearer:
    """Tests for OAuth2PasswordBearer token extraction."""

    def test_bearer_token_extracted_from_header(self, client, auth_token):
        """Test that Bearer token is correctly extracted from Authorization header."""
        response = client.get(
            "/api/auth/me", headers={"Authorization": f"Bearer {auth_token}"}
        )

        assert response.status_code == 200

    def test_missing_authorization_header(self, client):
        """Test that missing Authorization header returns 401."""
        response = client.get("/api/auth/me")

        assert response.status_code == 401
        assert "WWW-Authenticate" in response.headers

    def test_wrong_auth_scheme(self, client, auth_token):
        """Test that non-Bearer auth scheme returns 401."""
        response = client.get(
            "/api/auth/me", headers={"Authorization": f"Basic {auth_token}"}
        )

        assert response.status_code == 401

    def test_empty_bearer_token(self, client):
        """Test that empty Bearer token returns 401."""
        response = client.get("/api/auth/me", headers={"Authorization": "Bearer "})

        assert response.status_code == 401

    def test_bearer_with_extra_spaces(self, client, auth_token):
        """Test token with extra spaces in header."""
        # Most implementations handle this, but behavior may vary
        response = client.get(
            "/api/auth/me", headers={"Authorization": f"Bearer  {auth_token}"}
        )

        # Could be 200 (trimmed) or 401 (strict parsing)
        assert response.status_code in [200, 401]


class TestAuthenticationFlow:
    """Tests for complete authentication flow."""

    def test_register_login_access_flow(self, client):
        """Test complete flow: register -> login -> access protected endpoint."""
        # Step 1: Register
        user_data = {
            "username": "flowtest",
            "email": "flowtest@example.com",
            "password": "flowpassword123",
        }
        register_response = client.post("/api/auth/register", json=user_data)
        assert register_response.status_code == 201

        # Step 2: Login
        login_data = {
            "email": user_data["email"],
            "password": user_data["password"],
        }
        login_response = client.post("/api/auth/login", json=login_data)
        assert login_response.status_code == 200
        token = login_response.json()["access_token"]

        # Step 3: Access protected endpoint
        me_response = client.get(
            "/api/auth/me", headers={"Authorization": f"Bearer {token}"}
        )
        assert me_response.status_code == 200
        assert me_response.json()["email"] == user_data["email"]

    def test_multiple_logins_same_user(self, client, registered_user):
        """Test that multiple logins generate valid tokens."""
        login_data = {
            "email": registered_user["email"],
            "password": registered_user["password"],
        }

        # First login
        response1 = client.post("/api/auth/login", json=login_data)
        token1 = response1.json()["access_token"]

        # Second login
        response2 = client.post("/api/auth/login", json=login_data)
        token2 = response2.json()["access_token"]

        # Both tokens should be valid (different tokens due to different timestamps)
        me_response1 = client.get(
            "/api/auth/me", headers={"Authorization": f"Bearer {token1}"}
        )
        me_response2 = client.get(
            "/api/auth/me", headers={"Authorization": f"Bearer {token2}"}
        )

        assert me_response1.status_code == 200
        assert me_response2.status_code == 200

    def test_token_contains_correct_user_info(self, client, registered_user, auth_token):
        """Test that the token correctly identifies the user."""
        from app.utils.jwt import decode_access_token

        # Get user info from /me endpoint
        me_response = client.get(
            "/api/auth/me", headers={"Authorization": f"Bearer {auth_token}"}
        )
        user_info = me_response.json()

        # Decode token and verify subject matches user_id
        payload = decode_access_token(auth_token)
        assert payload is not None
        assert payload["sub"] == str(user_info["id"])


class TestSecurityConsiderations:
    """Tests for security-related behavior."""

    def test_password_not_leaked_in_registration_response(
        self, client, sample_user_data
    ):
        """Test that password is not included in registration response."""
        response = client.post("/api/auth/register", json=sample_user_data)

        data = response.json()
        assert "password" not in data
        assert "password_hash" not in data
        # Check none of the values contain the actual password
        for value in data.values():
            if isinstance(value, str):
                assert sample_user_data["password"] not in value

    def test_password_not_leaked_in_user_info(
        self, client, registered_user, auth_headers
    ):
        """Test that password is not included in /me response."""
        response = client.get("/api/auth/me", headers=auth_headers)

        data = response.json()
        assert "password" not in data
        assert "password_hash" not in data

    def test_error_message_does_not_reveal_email_existence(self, client):
        """Test that login error doesn't reveal if email exists."""
        # Try with non-existent email
        response1 = client.post(
            "/api/auth/login",
            json={"email": "nonexistent@example.com", "password": "anypassword"},
        )

        # Register a user
        user_data = {
            "username": "revealtest",
            "email": "revealtest@example.com",
            "password": "password123",
        }
        client.post("/api/auth/register", json=user_data)

        # Try with existing email but wrong password
        response2 = client.post(
            "/api/auth/login",
            json={"email": user_data["email"], "password": "wrongpassword"},
        )

        # Both should return same error message
        assert response1.json()["detail"] == response2.json()["detail"]

    def test_www_authenticate_header_on_401(self, client):
        """Test that 401 responses include WWW-Authenticate header."""
        response = client.get("/api/auth/me")

        assert response.status_code == 401
        assert "WWW-Authenticate" in response.headers
        assert "Bearer" in response.headers["WWW-Authenticate"]

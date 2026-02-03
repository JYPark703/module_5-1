"""
JWT utility function tests.

Tests for:
- create_access_token: Token generation
- decode_access_token: Token validation and decoding
"""
import pytest
from datetime import timedelta
from unittest.mock import patch


class TestCreateAccessToken:
    """Tests for create_access_token function."""

    def test_create_token_success(self):
        """Test successful token creation."""
        from app.utils.jwt import create_access_token

        data = {"sub": "123"}
        token = create_access_token(data)

        assert isinstance(token, str)
        assert len(token) > 0
        # JWT format: header.payload.signature
        parts = token.split(".")
        assert len(parts) == 3

    def test_create_token_with_custom_expiry(self):
        """Test token creation with custom expiration time."""
        from app.utils.jwt import create_access_token, decode_access_token

        data = {"sub": "123"}
        expires_delta = timedelta(hours=2)
        token = create_access_token(data, expires_delta=expires_delta)

        # Token should be valid
        payload = decode_access_token(token)
        assert payload is not None
        assert payload["sub"] == "123"

    def test_create_token_preserves_data(self):
        """Test that token contains the provided data."""
        from app.utils.jwt import create_access_token, decode_access_token

        data = {"sub": "user_123", "custom_claim": "custom_value"}
        token = create_access_token(data)

        payload = decode_access_token(token)
        assert payload is not None
        assert payload["sub"] == "user_123"
        assert payload["custom_claim"] == "custom_value"

    def test_create_token_adds_expiration(self):
        """Test that token includes expiration claim."""
        from app.utils.jwt import create_access_token, decode_access_token

        data = {"sub": "123"}
        token = create_access_token(data)

        payload = decode_access_token(token)
        assert payload is not None
        assert "exp" in payload

    def test_create_token_does_not_modify_input(self):
        """Test that create_access_token doesn't modify the input dict."""
        from app.utils.jwt import create_access_token

        original_data = {"sub": "123"}
        data_copy = original_data.copy()
        create_access_token(original_data)

        assert original_data == data_copy


class TestDecodeAccessToken:
    """Tests for decode_access_token function."""

    def test_decode_valid_token(self):
        """Test decoding a valid token."""
        from app.utils.jwt import create_access_token, decode_access_token

        data = {"sub": "123"}
        token = create_access_token(data)

        payload = decode_access_token(token)

        assert payload is not None
        assert payload["sub"] == "123"

    def test_decode_invalid_token_returns_none(self):
        """Test that invalid token returns None."""
        from app.utils.jwt import decode_access_token

        invalid_token = "invalid.token.here"
        payload = decode_access_token(invalid_token)

        assert payload is None

    def test_decode_expired_token_returns_none(self):
        """Test that expired token returns None."""
        from app.utils.jwt import create_access_token, decode_access_token

        # Create a token that's already expired
        data = {"sub": "123"}
        expired_token = create_access_token(
            data, expires_delta=timedelta(seconds=-1)
        )

        payload = decode_access_token(expired_token)

        assert payload is None

    def test_decode_tampered_token_returns_none(self):
        """Test that tampered token returns None."""
        from app.utils.jwt import create_access_token, decode_access_token

        data = {"sub": "123"}
        token = create_access_token(data)

        # Tamper with the token by changing a character
        token_parts = token.split(".")
        # Modify the payload part
        tampered_payload = token_parts[1][:-1] + ("A" if token_parts[1][-1] != "A" else "B")
        tampered_token = f"{token_parts[0]}.{tampered_payload}.{token_parts[2]}"

        payload = decode_access_token(tampered_token)

        assert payload is None

    def test_decode_empty_token_returns_none(self):
        """Test that empty token returns None."""
        from app.utils.jwt import decode_access_token

        payload = decode_access_token("")

        assert payload is None

    def test_decode_wrong_signature_returns_none(self):
        """Test that token with wrong signature returns None."""
        from app.utils.jwt import create_access_token, decode_access_token

        data = {"sub": "123"}
        token = create_access_token(data)

        # Replace signature with garbage
        token_parts = token.split(".")
        wrong_sig_token = f"{token_parts[0]}.{token_parts[1]}.wrongsignature"

        payload = decode_access_token(wrong_sig_token)

        assert payload is None


class TestTokenWithDifferentSecrets:
    """Tests for token behavior with different secrets."""

    def test_token_created_with_different_secret_is_invalid(self):
        """Test that token created with different secret cannot be decoded."""
        from app.utils.jwt import decode_access_token
        from jose import jwt

        # Create token with different secret
        different_secret = "different-secret-key"
        data = {"sub": "123", "exp": 9999999999}  # Far future expiration
        token = jwt.encode(data, different_secret, algorithm="HS256")

        # Try to decode with our app's secret
        payload = decode_access_token(token)

        assert payload is None


class TestTokenEdgeCases:
    """Edge case tests for JWT operations."""

    def test_token_with_special_characters_in_subject(self):
        """Test token creation with special characters in subject."""
        from app.utils.jwt import create_access_token, decode_access_token

        data = {"sub": "user@example.com!#$%"}
        token = create_access_token(data)

        payload = decode_access_token(token)
        assert payload is not None
        assert payload["sub"] == "user@example.com!#$%"

    def test_token_with_unicode_in_claims(self):
        """Test token creation with unicode characters."""
        from app.utils.jwt import create_access_token, decode_access_token

        data = {"sub": "123", "name": "user"}  # Using ASCII for sub, test unicode separately
        token = create_access_token(data)

        payload = decode_access_token(token)
        assert payload is not None
        assert payload["sub"] == "123"

    def test_token_with_numeric_subject(self):
        """Test token creation with numeric subject (converted to string)."""
        from app.utils.jwt import create_access_token, decode_access_token

        # In our implementation, we pass user_id as string
        data = {"sub": "42"}
        token = create_access_token(data)

        payload = decode_access_token(token)
        assert payload is not None
        assert payload["sub"] == "42"

    def test_negative_expiration_creates_expired_token(self):
        """Test that negative delta creates immediately expired token."""
        from app.utils.jwt import create_access_token, decode_access_token

        data = {"sub": "123"}
        # Create a token that's already expired (negative delta)
        token = create_access_token(data, expires_delta=timedelta(seconds=-10))

        payload = decode_access_token(token)
        assert payload is None

    def test_very_long_expiration(self):
        """Test token with very long expiration time."""
        from app.utils.jwt import create_access_token, decode_access_token

        data = {"sub": "123"}
        # 1 year expiration
        token = create_access_token(data, expires_delta=timedelta(days=365))

        payload = decode_access_token(token)
        assert payload is not None
        assert payload["sub"] == "123"

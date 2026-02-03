"""
Tests for User model.

Test coverage:
- User creation with valid data
- Unique email constraint
- Unique username constraint
- Required fields validation
- Password hash storage
"""
import pytest
from sqlalchemy.exc import IntegrityError

from app.models.user import User


class TestUserModel:
    """Test suite for User model."""

    def test_create_user_with_valid_data(self, db_session, sample_hashed_password):
        """Test creating a user with valid data."""
        user = User(
            username="testuser",
            email="test@example.com",
            password_hash=sample_hashed_password,
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)

        assert user.id is not None
        assert user.username == "testuser"
        assert user.email == "test@example.com"
        assert user.password_hash == sample_hashed_password
        assert user.created_at is not None

    def test_user_id_auto_increment(self, db_session, sample_hashed_password):
        """Test that user ID auto-increments."""
        user1 = User(
            username="user1",
            email="user1@example.com",
            password_hash=sample_hashed_password,
        )
        user2 = User(
            username="user2",
            email="user2@example.com",
            password_hash=sample_hashed_password,
        )

        db_session.add(user1)
        db_session.commit()
        db_session.add(user2)
        db_session.commit()

        assert user2.id == user1.id + 1

    def test_unique_email_constraint(self, db_session, sample_hashed_password):
        """Test that duplicate emails are rejected."""
        user1 = User(
            username="user1",
            email="same@example.com",
            password_hash=sample_hashed_password,
        )
        db_session.add(user1)
        db_session.commit()

        user2 = User(
            username="user2",
            email="same@example.com",  # Same email
            password_hash=sample_hashed_password,
        )
        db_session.add(user2)

        with pytest.raises(IntegrityError):
            db_session.commit()

    def test_unique_username_constraint(self, db_session, sample_hashed_password):
        """Test that duplicate usernames are rejected."""
        user1 = User(
            username="sameuser",
            email="user1@example.com",
            password_hash=sample_hashed_password,
        )
        db_session.add(user1)
        db_session.commit()

        user2 = User(
            username="sameuser",  # Same username
            email="user2@example.com",
            password_hash=sample_hashed_password,
        )
        db_session.add(user2)

        with pytest.raises(IntegrityError):
            db_session.commit()

    def test_email_required(self, db_session, sample_hashed_password):
        """Test that email is required (nullable=False)."""
        user = User(
            username="testuser",
            email=None,  # Email is required
            password_hash=sample_hashed_password,
        )
        db_session.add(user)

        with pytest.raises(IntegrityError):
            db_session.commit()

    def test_username_required(self, db_session, sample_hashed_password):
        """Test that username is required (nullable=False)."""
        user = User(
            username=None,  # Username is required
            email="test@example.com",
            password_hash=sample_hashed_password,
        )
        db_session.add(user)

        with pytest.raises(IntegrityError):
            db_session.commit()

    def test_password_hash_required(self, db_session):
        """Test that password_hash is required (nullable=False)."""
        user = User(
            username="testuser",
            email="test@example.com",
            password_hash=None,  # Password hash is required
        )
        db_session.add(user)

        with pytest.raises(IntegrityError):
            db_session.commit()

    def test_created_at_auto_set(self, db_session, sample_hashed_password):
        """Test that created_at is automatically set on creation."""
        user = User(
            username="testuser",
            email="test@example.com",
            password_hash=sample_hashed_password,
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)

        assert user.created_at is not None

    def test_password_hash_stored_correctly(self, db_session, sample_hashed_password):
        """Test that password hash is stored without modification."""
        user = User(
            username="testuser",
            email="test@example.com",
            password_hash=sample_hashed_password,
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)

        # Verify the hash is stored exactly as provided
        assert user.password_hash == sample_hashed_password
        # Verify hash is not stored as plain text
        assert user.password_hash != "securepassword123"

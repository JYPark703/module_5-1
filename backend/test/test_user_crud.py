"""
Tests for User CRUD functions.

Test coverage:
- create_user: Create new user
- get_user: Get user by ID
- get_user_by_email: Get user by email address
- get_user_by_username: Get user by username
- Duplicate email/username validation
- Password hash handling
"""
import pytest
from sqlalchemy.exc import IntegrityError

from app.crud.user import (
    create_user,
    get_user,
    get_user_by_email,
    get_user_by_username,
)


class TestCreateUser:
    """Test suite for create_user function."""

    def test_create_user_success(self, db_session, sample_hashed_password):
        """Test successful user creation."""
        user = create_user(
            db=db_session,
            username="newuser",
            email="newuser@example.com",
            password_hash=sample_hashed_password,
        )

        assert user.id is not None
        assert user.username == "newuser"
        assert user.email == "newuser@example.com"
        assert user.password_hash == sample_hashed_password
        assert user.created_at is not None

    def test_create_user_returns_user_with_id(self, db_session, sample_hashed_password):
        """Test that create_user returns a user with assigned ID."""
        user = create_user(
            db=db_session,
            username="testuser",
            email="test@example.com",
            password_hash=sample_hashed_password,
        )

        assert isinstance(user.id, int)
        assert user.id > 0

    def test_create_user_duplicate_email_fails(self, db_session, sample_hashed_password):
        """Test that creating user with duplicate email fails."""
        # Create first user
        create_user(
            db=db_session,
            username="user1",
            email="duplicate@example.com",
            password_hash=sample_hashed_password,
        )

        # Try to create second user with same email
        with pytest.raises(IntegrityError):
            create_user(
                db=db_session,
                username="user2",
                email="duplicate@example.com",
                password_hash=sample_hashed_password,
            )

    def test_create_user_duplicate_username_fails(self, db_session, sample_hashed_password):
        """Test that creating user with duplicate username fails."""
        # Create first user
        create_user(
            db=db_session,
            username="duplicateuser",
            email="user1@example.com",
            password_hash=sample_hashed_password,
        )

        # Try to create second user with same username
        with pytest.raises(IntegrityError):
            create_user(
                db=db_session,
                username="duplicateuser",
                email="user2@example.com",
                password_hash=sample_hashed_password,
            )

    def test_create_user_stores_hashed_password(self, db_session, sample_hashed_password):
        """Test that password hash is stored correctly."""
        user = create_user(
            db=db_session,
            username="testuser",
            email="test@example.com",
            password_hash=sample_hashed_password,
        )

        # Verify the hash is stored, not plain text
        assert user.password_hash == sample_hashed_password
        assert user.password_hash != "plainpassword"


class TestGetUser:
    """Test suite for get_user function."""

    def test_get_user_by_id_success(self, db_session, sample_hashed_password):
        """Test successful user retrieval by ID."""
        created_user = create_user(
            db=db_session,
            username="testuser",
            email="test@example.com",
            password_hash=sample_hashed_password,
        )

        found_user = get_user(db_session, created_user.id)

        assert found_user is not None
        assert found_user.id == created_user.id
        assert found_user.username == "testuser"
        assert found_user.email == "test@example.com"

    def test_get_user_not_found(self, db_session):
        """Test that get_user returns None for non-existent user."""
        user = get_user(db_session, 99999)

        assert user is None

    def test_get_user_with_zero_id(self, db_session):
        """Test that get_user returns None for ID 0."""
        user = get_user(db_session, 0)

        assert user is None

    def test_get_user_with_negative_id(self, db_session):
        """Test that get_user returns None for negative ID."""
        user = get_user(db_session, -1)

        assert user is None


class TestGetUserByEmail:
    """Test suite for get_user_by_email function."""

    def test_get_user_by_email_success(self, db_session, sample_hashed_password):
        """Test successful user retrieval by email."""
        created_user = create_user(
            db=db_session,
            username="testuser",
            email="findme@example.com",
            password_hash=sample_hashed_password,
        )

        found_user = get_user_by_email(db_session, "findme@example.com")

        assert found_user is not None
        assert found_user.id == created_user.id
        assert found_user.email == "findme@example.com"

    def test_get_user_by_email_not_found(self, db_session):
        """Test that get_user_by_email returns None for non-existent email."""
        user = get_user_by_email(db_session, "nonexistent@example.com")

        assert user is None

    def test_get_user_by_email_case_sensitive(self, db_session, sample_hashed_password):
        """Test that email lookup is case-sensitive (SQLite default)."""
        create_user(
            db=db_session,
            username="testuser",
            email="Test@Example.com",
            password_hash=sample_hashed_password,
        )

        # SQLite is case-sensitive for email by default
        found_user = get_user_by_email(db_session, "Test@Example.com")
        assert found_user is not None

        # Different case should not match
        not_found = get_user_by_email(db_session, "test@example.com")
        assert not_found is None

    def test_get_user_by_email_empty_string(self, db_session):
        """Test that get_user_by_email returns None for empty string."""
        user = get_user_by_email(db_session, "")

        assert user is None


class TestGetUserByUsername:
    """Test suite for get_user_by_username function."""

    def test_get_user_by_username_success(self, db_session, sample_hashed_password):
        """Test successful user retrieval by username."""
        created_user = create_user(
            db=db_session,
            username="findthisuser",
            email="test@example.com",
            password_hash=sample_hashed_password,
        )

        found_user = get_user_by_username(db_session, "findthisuser")

        assert found_user is not None
        assert found_user.id == created_user.id
        assert found_user.username == "findthisuser"

    def test_get_user_by_username_not_found(self, db_session):
        """Test that get_user_by_username returns None for non-existent username."""
        user = get_user_by_username(db_session, "nonexistentuser")

        assert user is None

    def test_get_user_by_username_case_sensitive(self, db_session, sample_hashed_password):
        """Test that username lookup is case-sensitive (SQLite default)."""
        create_user(
            db=db_session,
            username="TestUser",
            email="test@example.com",
            password_hash=sample_hashed_password,
        )

        # SQLite is case-sensitive for username by default
        found_user = get_user_by_username(db_session, "TestUser")
        assert found_user is not None

        # Different case should not match
        not_found = get_user_by_username(db_session, "testuser")
        assert not_found is None

    def test_get_user_by_username_empty_string(self, db_session):
        """Test that get_user_by_username returns None for empty string."""
        user = get_user_by_username(db_session, "")

        assert user is None


class TestPasswordHashHandling:
    """Test suite for password hash storage and retrieval."""

    def test_password_hash_not_modified(self, db_session):
        """Test that password hash is stored exactly as provided."""
        original_hash = "$2b$12$abcdefghijklmnopqrstuvwxyz123456789ABCDEFGH"

        user = create_user(
            db=db_session,
            username="testuser",
            email="test@example.com",
            password_hash=original_hash,
        )

        assert user.password_hash == original_hash

    def test_password_hash_retrievable(self, db_session, sample_hashed_password):
        """Test that password hash can be retrieved for verification."""
        created_user = create_user(
            db=db_session,
            username="testuser",
            email="test@example.com",
            password_hash=sample_hashed_password,
        )

        found_user = get_user_by_email(db_session, "test@example.com")

        assert found_user.password_hash == sample_hashed_password

    def test_different_users_can_have_same_password_hash(self, db_session, sample_hashed_password):
        """Test that multiple users can have the same password hash (same password)."""
        user1 = create_user(
            db=db_session,
            username="user1",
            email="user1@example.com",
            password_hash=sample_hashed_password,
        )

        user2 = create_user(
            db=db_session,
            username="user2",
            email="user2@example.com",
            password_hash=sample_hashed_password,
        )

        assert user1.password_hash == user2.password_hash
        assert user1.id != user2.id

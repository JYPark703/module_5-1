from sqlalchemy.orm import Session

from app.models.user import User


def get_user(db: Session, user_id: int) -> User | None:
    """Find user by ID.

    Args:
        db: Database session
        user_id: User's primary key ID

    Returns:
        User object if found, None otherwise
    """
    return db.query(User).filter(User.id == user_id).first()


def get_user_by_email(db: Session, email: str) -> User | None:
    """Find user by email address.

    Args:
        db: Database session
        email: User's email address

    Returns:
        User object if found, None otherwise
    """
    return db.query(User).filter(User.email == email).first()


def get_user_by_username(db: Session, username: str) -> User | None:
    """Find user by username.

    Args:
        db: Database session
        username: User's username

    Returns:
        User object if found, None otherwise
    """
    return db.query(User).filter(User.username == username).first()


def create_user(db: Session, username: str, email: str, password_hash: str) -> User:
    """Create a new user.

    Note: This function accepts an already-hashed password.
    Password hashing should be done before calling this function.

    Args:
        db: Database session
        username: User's unique username
        email: User's unique email address
        password_hash: Already-hashed password string

    Returns:
        Created User object with assigned ID
    """
    db_user = User(
        username=username,
        email=email,
        password_hash=password_hash,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

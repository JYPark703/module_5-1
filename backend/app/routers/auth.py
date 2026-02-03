"""Authentication API endpoints."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.crud.user import get_user_by_email, get_user_by_username, create_user
from app.utils.password import hash_password, verify_password
from app.utils.jwt import create_access_token
from app.schemas import UserCreate, UserLogin, UserResponse, Token
from app.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user.

    Creates a new user account with the provided username, email, and password.
    The password is hashed before storing in the database.

    Args:
        user_data: User registration data containing username, email, and password.
        db: Database session.

    Returns:
        Created user information (without password).

    Raises:
        HTTPException: 409 if email or username already exists.
    """
    # Check if email already exists
    existing_user = get_user_by_email(db, user_data.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )

    # Check if username already exists
    existing_user = get_user_by_username(db, user_data.username)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username already taken",
        )

    # Hash the password
    hashed_password = hash_password(user_data.password)

    # Create the user
    user = create_user(
        db=db,
        username=user_data.username,
        email=user_data.email,
        password_hash=hashed_password,
    )

    return user


@router.post("/login", response_model=Token)
def login(user_data: UserLogin, db: Session = Depends(get_db)):
    """Authenticate a user and return an access token.

    Verifies the user's credentials and generates a JWT access token
    if authentication is successful.

    Args:
        user_data: Login credentials containing email and password.
        db: Database session.

    Returns:
        Access token for authenticated API requests.

    Raises:
        HTTPException: 401 if email not found or password incorrect.
    """
    # Find user by email
    user = get_user_by_email(db, user_data.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Verify password
    if not verify_password(user_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Create access token with user_id as subject
    access_token = create_access_token(data={"sub": str(user.id)})

    return Token(access_token=access_token)


@router.get("/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get the current authenticated user's information.

    Requires a valid JWT token in the Authorization header.

    Args:
        current_user: User object from get_current_user dependency.

    Returns:
        Current user's information.
    """
    return current_user

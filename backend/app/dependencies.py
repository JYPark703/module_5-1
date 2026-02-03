"""FastAPI dependencies for the application."""

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.crud.user import get_user
from app.utils.jwt import decode_access_token
from app.models.user import User

# OAuth2 scheme for token extraction from Authorization header
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Get the current authenticated user from the JWT token.

    This dependency extracts the JWT token from the Authorization header,
    decodes it, and retrieves the corresponding user from the database.

    Args:
        token: JWT token extracted from Authorization header by OAuth2PasswordBearer.
        db: Database session from get_db dependency.

    Returns:
        User object for the authenticated user.

    Raises:
        HTTPException: 401 if token is invalid, expired, or user not found.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    # Decode the token
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception

    # Extract user_id from token subject
    user_id_str: str | None = payload.get("sub")
    if user_id_str is None:
        raise credentials_exception

    try:
        user_id = int(user_id_str)
    except ValueError:
        raise credentials_exception

    # Get user from database
    user = get_user(db, user_id)
    if user is None:
        raise credentials_exception

    return user

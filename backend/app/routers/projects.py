"""Project API endpoints."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.crud.project import (
    get_projects_by_user,
    get_project,
    create_project,
    update_project,
    delete_project,
)
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse
from app.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api/projects", tags=["projects"])


@router.get("", response_model=list[ProjectResponse])
def list_projects(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all projects for the current authenticated user.

    Returns a list of projects owned by the authenticated user,
    ordered by creation date (newest first).

    Args:
        db: Database session.
        current_user: Authenticated user from JWT token.

    Returns:
        List of project objects belonging to the user.
    """
    return get_projects_by_user(db, current_user.id)


@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_new_project(
    project_data: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new project for the current authenticated user.

    Creates a project with the provided name, color, and optional description.

    Args:
        project_data: Project creation data.
        db: Database session.
        current_user: Authenticated user from JWT token.

    Returns:
        Created project object with assigned ID.
    """
    return create_project(
        db=db,
        user_id=current_user.id,
        name=project_data.name,
        color=project_data.color,
        description=project_data.description,
    )


@router.get("/{project_id}", response_model=ProjectResponse)
def get_project_by_id(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single project by ID.

    Returns the project if it exists and belongs to the authenticated user.

    Args:
        project_id: ID of the project to retrieve.
        db: Database session.
        current_user: Authenticated user from JWT token.

    Returns:
        Project object if found.

    Raises:
        HTTPException: 404 if project not found or doesn't belong to user.
    """
    project = get_project(db, project_id, current_user.id)
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )
    return project


@router.put("/{project_id}", response_model=ProjectResponse)
def update_project_by_id(
    project_id: int,
    project_data: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update an existing project.

    Updates the project with the provided fields. Only provided fields
    will be updated; omitted fields remain unchanged.

    Args:
        project_id: ID of the project to update.
        project_data: Project update data (all fields optional).
        db: Database session.
        current_user: Authenticated user from JWT token.

    Returns:
        Updated project object.

    Raises:
        HTTPException: 404 if project not found or doesn't belong to user.
    """
    # Get update data, excluding None values
    update_data = project_data.model_dump(exclude_unset=True)

    project = update_project(
        db=db,
        project_id=project_id,
        user_id=current_user.id,
        **update_data,
    )

    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    return project


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project_by_id(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a project.

    Deletes the project if it exists and belongs to the authenticated user.
    Related schedules will be cascade deleted.

    Args:
        project_id: ID of the project to delete.
        db: Database session.
        current_user: Authenticated user from JWT token.

    Raises:
        HTTPException: 404 if project not found or doesn't belong to user.
    """
    deleted = delete_project(db, project_id, current_user.id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )
    return None

from sqlalchemy.orm import Session

from app.models.project import Project


def get_projects_by_user(db: Session, user_id: int) -> list[Project]:
    """Get all projects for a specific user.

    Args:
        db: Database session
        user_id: ID of the user whose projects to retrieve

    Returns:
        List of Project objects belonging to the user
    """
    return (
        db.query(Project)
        .filter(Project.user_id == user_id)
        .order_by(Project.created_at.desc())
        .all()
    )


def get_project(db: Session, project_id: int, user_id: int) -> Project | None:
    """Get a single project by ID with user validation.

    Args:
        db: Database session
        project_id: ID of the project to retrieve
        user_id: ID of the user (for ownership validation)

    Returns:
        Project object if found and belongs to user, None otherwise
    """
    return (
        db.query(Project)
        .filter(Project.id == project_id, Project.user_id == user_id)
        .first()
    )


def create_project(
    db: Session,
    user_id: int,
    name: str,
    color: str,
    description: str | None = None
) -> Project:
    """Create a new project.

    Args:
        db: Database session
        user_id: ID of the user who owns this project
        name: Project name (max 100 characters)
        color: Hex color code (#RRGGBB format)
        description: Optional project description

    Returns:
        Created Project object with assigned ID
    """
    db_project = Project(
        user_id=user_id,
        name=name,
        color=color,
        description=description,
    )
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project


def update_project(
    db: Session,
    project_id: int,
    user_id: int,
    **kwargs
) -> Project | None:
    """Update an existing project.

    Only updates fields that are provided in kwargs.
    Validates that the project belongs to the specified user.

    Args:
        db: Database session
        project_id: ID of the project to update
        user_id: ID of the user (for ownership validation)
        **kwargs: Fields to update (name, color, description)

    Returns:
        Updated Project object if found and updated, None if not found
    """
    db_project = (
        db.query(Project)
        .filter(Project.id == project_id, Project.user_id == user_id)
        .first()
    )

    if db_project is None:
        return None

    # Only update allowed fields
    allowed_fields = {"name", "color", "description"}
    for key, value in kwargs.items():
        if key in allowed_fields and value is not None:
            setattr(db_project, key, value)

    db.commit()
    db.refresh(db_project)
    return db_project


def delete_project(db: Session, project_id: int, user_id: int) -> bool:
    """Delete a project.

    Validates that the project belongs to the specified user before deletion.
    Related schedules will be cascade deleted.

    Args:
        db: Database session
        project_id: ID of the project to delete
        user_id: ID of the user (for ownership validation)

    Returns:
        True if project was deleted, False if not found
    """
    db_project = (
        db.query(Project)
        .filter(Project.id == project_id, Project.user_id == user_id)
        .first()
    )

    if db_project is None:
        return False

    db.delete(db_project)
    db.commit()
    return True

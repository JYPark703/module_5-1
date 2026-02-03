from datetime import date
from calendar import monthrange

from sqlalchemy.orm import Session

from app.models.project import Project
from app.models.schedule import Schedule, ScheduleStatus


def get_schedules_by_user(db: Session, user_id: int) -> list[Schedule]:
    """Get all schedules for a specific user.

    Includes both schedules belonging to user's projects and standalone schedules
    (those without a project_id). All schedules are filtered by user_id.

    Args:
        db: Database session
        user_id: ID of the user whose schedules to retrieve

    Returns:
        List of Schedule objects belonging to the user
    """
    return (
        db.query(Schedule)
        .filter(Schedule.user_id == user_id)
        .order_by(Schedule.date.desc(), Schedule.start_time.asc())
        .all()
    )


def get_schedules_by_date(db: Session, user_id: int, target_date: date) -> list[Schedule]:
    """Get all schedules for a specific date.

    Includes both schedules belonging to user's projects and standalone schedules.

    Args:
        db: Database session
        user_id: ID of the user (for ownership validation)
        target_date: The date to retrieve schedules for

    Returns:
        List of Schedule objects for the specified date
    """
    return (
        db.query(Schedule)
        .filter(Schedule.user_id == user_id, Schedule.date == target_date)
        .order_by(Schedule.start_time.asc())
        .all()
    )


def get_schedules_by_month(
    db: Session,
    user_id: int,
    year: int,
    month: int
) -> list[Schedule]:
    """Get all schedules for a specific month (calendar view).

    Includes both schedules belonging to user's projects and standalone schedules.

    Args:
        db: Database session
        user_id: ID of the user (for ownership validation)
        year: Year to retrieve schedules for
        month: Month to retrieve schedules for (1-12)

    Returns:
        List of Schedule objects for the specified month
    """
    first_day = date(year, month, 1)
    last_day = date(year, month, monthrange(year, month)[1])

    return (
        db.query(Schedule)
        .filter(
            Schedule.user_id == user_id,
            Schedule.date >= first_day,
            Schedule.date <= last_day
        )
        .order_by(Schedule.date.asc(), Schedule.start_time.asc())
        .all()
    )


def get_schedule(db: Session, schedule_id: int, user_id: int) -> Schedule | None:
    """Get a single schedule by ID with user validation.

    Validates ownership directly through schedule's user_id.

    Args:
        db: Database session
        schedule_id: ID of the schedule to retrieve
        user_id: ID of the user (for ownership validation)

    Returns:
        Schedule object if found and belongs to user, None otherwise
    """
    return (
        db.query(Schedule)
        .filter(Schedule.id == schedule_id, Schedule.user_id == user_id)
        .first()
    )


def create_schedule(
    db: Session,
    project_id: int | None,
    user_id: int,
    title: str,
    schedule_date: date,
    start_time=None,
    end_time=None,
    status: ScheduleStatus = ScheduleStatus.pending,
    progress: int = 0
) -> Schedule | None:
    """Create a new schedule.

    Validates project ownership before creating the schedule if project_id is provided.
    If project_id is None, creates a standalone schedule without project validation.

    Args:
        db: Database session
        project_id: ID of the project this schedule belongs to (optional, can be None)
        user_id: ID of the user who owns this schedule
        title: Schedule title (max 200 characters)
        schedule_date: Date of the schedule
        start_time: Optional start time
        end_time: Optional end time
        status: Schedule status (default: pending)
        progress: Progress percentage 0-100 (default: 0)

    Returns:
        Created Schedule object with assigned ID, or None if project not found/not owned
    """
    # Validate project ownership only if project_id is provided
    if project_id is not None:
        project = (
            db.query(Project)
            .filter(Project.id == project_id, Project.user_id == user_id)
            .first()
        )
        if project is None:
            return None

    # Validate progress range
    if progress < 0 or progress > 100:
        raise ValueError("Progress must be between 0 and 100")

    db_schedule = Schedule(
        user_id=user_id,
        project_id=project_id,
        title=title,
        date=schedule_date,
        start_time=start_time,
        end_time=end_time,
        status=status,
        progress=progress,
    )
    db.add(db_schedule)
    db.commit()
    db.refresh(db_schedule)
    return db_schedule


def update_schedule(
    db: Session,
    schedule_id: int,
    user_id: int,
    **kwargs
) -> Schedule | None:
    """Update an existing schedule.

    Only updates fields that are provided in kwargs.
    Validates ownership directly through schedule's user_id.

    Args:
        db: Database session
        schedule_id: ID of the schedule to update
        user_id: ID of the user (for ownership validation)
        **kwargs: Fields to update (title, date, start_time, end_time, status, progress)

    Returns:
        Updated Schedule object if found and updated, None if not found/not owned
    """
    # Get the schedule with ownership validation
    db_schedule = (
        db.query(Schedule)
        .filter(Schedule.id == schedule_id, Schedule.user_id == user_id)
        .first()
    )

    if db_schedule is None:
        return None

    # Only update allowed fields
    allowed_fields = {"title", "date", "start_time", "end_time", "status", "progress"}
    for key, value in kwargs.items():
        if key in allowed_fields and value is not None:
            # Validate progress range
            if key == "progress":
                if value < 0 or value > 100:
                    raise ValueError("Progress must be between 0 and 100")
            setattr(db_schedule, key, value)

    db.commit()
    db.refresh(db_schedule)
    return db_schedule


def update_schedule_progress(
    db: Session,
    schedule_id: int,
    user_id: int,
    progress: int
) -> Schedule | None:
    """Update only the progress of a schedule.

    Validates ownership directly through schedule's user_id.

    Args:
        db: Database session
        schedule_id: ID of the schedule to update
        user_id: ID of the user (for ownership validation)
        progress: New progress value (0-100)

    Returns:
        Updated Schedule object if found and updated, None if not found/not owned
    """
    if progress < 0 or progress > 100:
        raise ValueError("Progress must be between 0 and 100")

    # Get the schedule with ownership validation
    db_schedule = (
        db.query(Schedule)
        .filter(Schedule.id == schedule_id, Schedule.user_id == user_id)
        .first()
    )

    if db_schedule is None:
        return None

    db_schedule.progress = progress
    db.commit()
    db.refresh(db_schedule)
    return db_schedule


def delete_schedule(db: Session, schedule_id: int, user_id: int) -> bool:
    """Delete a schedule.

    Validates ownership directly through schedule's user_id.
    Related tasks will be cascade deleted.

    Args:
        db: Database session
        schedule_id: ID of the schedule to delete
        user_id: ID of the user (for ownership validation)

    Returns:
        True if schedule was deleted, False if not found/not owned
    """
    # Get the schedule with ownership validation
    db_schedule = (
        db.query(Schedule)
        .filter(Schedule.id == schedule_id, Schedule.user_id == user_id)
        .first()
    )

    if db_schedule is None:
        return False

    db.delete(db_schedule)
    db.commit()
    return True

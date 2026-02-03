"""Schedule API endpoints."""

from datetime import date, datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.crud.schedule import (
    get_schedules_by_user,
    get_schedules_by_date,
    get_schedules_by_month,
    get_schedule,
    create_schedule,
    update_schedule,
    update_schedule_progress,
    delete_schedule,
)
from app.schemas.schedule import (
    ScheduleCreate,
    ScheduleUpdate,
    ScheduleProgressUpdate,
    ScheduleResponse,
)
from app.dependencies import get_current_user
from app.models.user import User
from app.models.schedule import ScheduleStatus as DBScheduleStatus

router = APIRouter(prefix="/api/schedules", tags=["schedules"])


@router.get("", response_model=list[ScheduleResponse])
def list_schedules(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all schedules for the current authenticated user.

    Returns a list of schedules belonging to the authenticated user's projects,
    ordered by date (newest first), then by start time.

    Args:
        db: Database session.
        current_user: Authenticated user from JWT token.

    Returns:
        List of schedule objects belonging to the user.
    """
    return get_schedules_by_user(db, current_user.id)


@router.get("/date/{target_date}", response_model=list[ScheduleResponse])
def list_schedules_by_date(
    target_date: date,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all schedules for a specific date.

    Returns schedules for the specified date belonging to the authenticated user's projects,
    ordered by start time.

    Args:
        target_date: Date to retrieve schedules for (YYYY-MM-DD format).
        db: Database session.
        current_user: Authenticated user from JWT token.

    Returns:
        List of schedule objects for the specified date.
    """
    return get_schedules_by_date(db, current_user.id, target_date)


@router.get("/monthly", response_model=list[ScheduleResponse])
def list_schedules_by_month(
    year: int = Query(..., ge=2000, le=2100, description="Year (2000-2100)"),
    month: int = Query(..., ge=1, le=12, description="Month (1-12)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all schedules for a specific month (calendar view).

    Returns schedules for the specified month belonging to the authenticated user's projects,
    ordered by date, then by start time.

    Args:
        year: Year to retrieve schedules for (2000-2100).
        month: Month to retrieve schedules for (1-12).
        db: Database session.
        current_user: Authenticated user from JWT token.

    Returns:
        List of schedule objects for the specified month.
    """
    return get_schedules_by_month(db, current_user.id, year, month)


@router.post("", response_model=ScheduleResponse, status_code=status.HTTP_201_CREATED)
def create_new_schedule(
    schedule_data: ScheduleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new schedule for the current authenticated user.

    Creates a schedule with the provided data. If project_id is provided,
    the project must belong to the authenticated user. Schedules can also
    be created without a project (standalone schedules).

    Args:
        schedule_data: Schedule creation data.
        db: Database session.
        current_user: Authenticated user from JWT token.

    Returns:
        Created schedule object with assigned ID.

    Raises:
        HTTPException: 404 if project_id is provided but project not found or doesn't belong to user.
    """
    # Convert schema enum to DB enum
    db_status = DBScheduleStatus(schedule_data.status.value)

    schedule = create_schedule(
        db=db,
        project_id=schedule_data.project_id,
        user_id=current_user.id,
        title=schedule_data.title,
        schedule_date=schedule_data.date,
        start_time=schedule_data.start_time,
        end_time=schedule_data.end_time,
        status=db_status,
        progress=schedule_data.progress,
    )

    # schedule is None only when project_id was provided but project not found/access denied
    if schedule is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found or access denied",
        )

    return schedule


@router.get("/{schedule_id}", response_model=ScheduleResponse)
def get_schedule_by_id(
    schedule_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single schedule by ID.

    Returns the schedule if it exists and belongs to the authenticated user's projects.

    Args:
        schedule_id: ID of the schedule to retrieve.
        db: Database session.
        current_user: Authenticated user from JWT token.

    Returns:
        Schedule object if found.

    Raises:
        HTTPException: 404 if schedule not found or doesn't belong to user.
    """
    schedule = get_schedule(db, schedule_id, current_user.id)
    if schedule is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Schedule not found",
        )
    return schedule


@router.put("/{schedule_id}", response_model=ScheduleResponse)
def update_schedule_by_id(
    schedule_id: int,
    schedule_data: ScheduleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update an existing schedule.

    Updates the schedule with the provided fields. Only provided fields
    will be updated; omitted fields remain unchanged.
    Note: project_id cannot be changed.

    Args:
        schedule_id: ID of the schedule to update.
        schedule_data: Schedule update data (all fields optional).
        db: Database session.
        current_user: Authenticated user from JWT token.

    Returns:
        Updated schedule object.

    Raises:
        HTTPException: 404 if schedule not found or doesn't belong to user.
    """
    # Get update data, excluding None values
    update_data = schedule_data.model_dump(exclude_unset=True)

    # Convert schema enum to DB enum if status is being updated
    if "status" in update_data and update_data["status"] is not None:
        update_data["status"] = DBScheduleStatus(update_data["status"].value)

    schedule = update_schedule(
        db=db,
        schedule_id=schedule_id,
        user_id=current_user.id,
        **update_data,
    )

    if schedule is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Schedule not found",
        )

    return schedule


@router.patch("/{schedule_id}/progress", response_model=ScheduleResponse)
def update_schedule_progress_only(
    schedule_id: int,
    progress_data: ScheduleProgressUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update only the progress of a schedule.

    A dedicated endpoint for quick progress updates without modifying other fields.

    Args:
        schedule_id: ID of the schedule to update.
        progress_data: Progress update data containing only the progress value.
        db: Database session.
        current_user: Authenticated user from JWT token.

    Returns:
        Updated schedule object.

    Raises:
        HTTPException: 404 if schedule not found or doesn't belong to user.
    """
    schedule = update_schedule_progress(
        db=db,
        schedule_id=schedule_id,
        user_id=current_user.id,
        progress=progress_data.progress,
    )

    if schedule is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Schedule not found",
        )

    return schedule


@router.delete("/{schedule_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_schedule_by_id(
    schedule_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a schedule.

    Deletes the schedule if it exists and belongs to the authenticated user's projects.
    Related tasks will be cascade deleted.

    Args:
        schedule_id: ID of the schedule to delete.
        db: Database session.
        current_user: Authenticated user from JWT token.

    Raises:
        HTTPException: 404 if schedule not found or doesn't belong to user.
    """
    deleted = delete_schedule(db, schedule_id, current_user.id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Schedule not found",
        )
    return None

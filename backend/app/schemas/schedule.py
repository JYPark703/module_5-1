"""Schedule schemas for request/response validation."""

from datetime import date, time, datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ScheduleStatus(str, Enum):
    """Schedule status enumeration for API schemas.

    Values:
        pending: Not started yet
        in_progress: Currently being worked on
        completed: Successfully finished
        cancelled: Cancelled/abandoned
    """
    pending = "pending"
    in_progress = "in_progress"
    completed = "completed"
    cancelled = "cancelled"


class ScheduleCreate(BaseModel):
    """Schema for schedule creation request.

    Attributes:
        project_id: Optional ID of the project this schedule belongs to (None for standalone schedules)
        title: Schedule title (max 200 characters)
        date: Date of the schedule (YYYY-MM-DD format)
        start_time: Optional start time (HH:MM:SS format)
        end_time: Optional end time (HH:MM:SS format)
        status: Schedule status (default: pending)
        progress: Progress percentage 0-100 (default: 0)
    """

    project_id: Optional[int] = None
    title: str = Field(..., max_length=200)
    date: date
    start_time: Optional[time] = None
    end_time: Optional[time] = None
    status: ScheduleStatus = ScheduleStatus.pending
    progress: int = Field(default=0, ge=0, le=100)

    @field_validator("progress")
    @classmethod
    def validate_progress(cls, v: int) -> int:
        """Validate progress is between 0 and 100."""
        if v < 0 or v > 100:
            raise ValueError("Progress must be between 0 and 100")
        return v


class ScheduleUpdate(BaseModel):
    """Schema for schedule update request.

    All fields are optional except project_id which should not be changeable.
    Only provided fields will be updated.

    Attributes:
        title: Schedule title (max 200 characters)
        date: Date of the schedule (YYYY-MM-DD format)
        start_time: Optional start time (HH:MM:SS format)
        end_time: Optional end time (HH:MM:SS format)
        status: Schedule status
        progress: Progress percentage 0-100
    """

    title: Optional[str] = Field(default=None, max_length=200)
    date: Optional[date] = None
    start_time: Optional[time] = None
    end_time: Optional[time] = None
    status: Optional[ScheduleStatus] = None
    progress: Optional[int] = Field(default=None, ge=0, le=100)

    @field_validator("progress")
    @classmethod
    def validate_progress(cls, v: Optional[int]) -> Optional[int]:
        """Validate progress is between 0 and 100 if provided."""
        if v is not None and (v < 0 or v > 100):
            raise ValueError("Progress must be between 0 and 100")
        return v


class ScheduleProgressUpdate(BaseModel):
    """Schema for updating only the progress of a schedule.

    Attributes:
        progress: Progress percentage 0-100
    """

    progress: int = Field(..., ge=0, le=100)

    @field_validator("progress")
    @classmethod
    def validate_progress(cls, v: int) -> int:
        """Validate progress is between 0 and 100."""
        if v < 0 or v > 100:
            raise ValueError("Progress must be between 0 and 100")
        return v


class ProjectInfo(BaseModel):
    """Nested project information for schedule response.

    Attributes:
        name: Project name
        color: Project hex color code
    """

    name: str
    color: str

    model_config = ConfigDict(from_attributes=True)


class ScheduleResponse(BaseModel):
    """Schema for schedule response.

    Attributes:
        id: Schedule ID
        user_id: ID of the user who owns this schedule
        project_id: Optional ID of the project this schedule belongs to (None for standalone schedules)
        title: Schedule title
        date: Date of the schedule
        start_time: Optional start time
        end_time: Optional end time
        status: Schedule status
        progress: Progress percentage 0-100
        created_at: Timestamp when schedule was created
        updated_at: Timestamp when schedule was last updated (may be None)
        project: Optional nested project info (name, color) - None for standalone schedules
    """

    id: int
    user_id: int
    project_id: Optional[int]
    title: str
    date: date
    start_time: Optional[time]
    end_time: Optional[time]
    status: ScheduleStatus
    progress: int
    created_at: datetime
    updated_at: Optional[datetime]
    project: Optional[ProjectInfo]

    model_config = ConfigDict(from_attributes=True)

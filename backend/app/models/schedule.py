from sqlalchemy import Column, Integer, String, Date, Time, DateTime, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum

from app.database import Base


class ScheduleStatus(enum.Enum):
    """Schedule status enumeration.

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


class Schedule(Base):
    """Schedule model for project timeline management.

    Attributes:
        id: Primary key
        user_id: Foreign key to users table (required for ownership)
        project_id: Foreign key to projects table (optional, can be None for standalone schedules)
        title: Schedule title (max 200 characters)
        date: Date of the schedule (indexed for fast queries)
        start_time: Optional start time
        end_time: Optional end time
        status: Schedule status (pending, in_progress, completed, cancelled)
        progress: Progress percentage (0-100)
        created_at: Timestamp when schedule was created
        updated_at: Timestamp when schedule was last updated
    """
    __tablename__ = "schedules"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=True, index=True)
    title = Column(String(200), nullable=False)
    date = Column(Date, nullable=False, index=True)
    start_time = Column(Time, nullable=True)
    end_time = Column(Time, nullable=True)
    status = Column(
        SQLEnum(ScheduleStatus),
        nullable=False,
        default=ScheduleStatus.pending
    )
    progress = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="schedules")
    project = relationship("Project", back_populates="schedules")  # optional - project can be None
    # Note: 'tasks' relationship will be added in Phase 6 when Task model is created
    # The relationship will be: tasks = relationship("Task", back_populates="schedule",
    #                                                cascade="all, delete-orphan", lazy="dynamic")

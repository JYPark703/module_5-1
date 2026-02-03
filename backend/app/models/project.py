from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class Project(Base):
    """Project model for organizing user schedules.

    Attributes:
        id: Primary key
        user_id: Foreign key to users table (owner of the project)
        name: Project name (max 100 characters)
        color: Hex color code (#RRGGBB format)
        description: Optional project description (max 500 characters)
        created_at: Timestamp when project was created
        updated_at: Timestamp when project was last updated
    """
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(100), nullable=False)
    color = Column(String(7), nullable=False)  # Hex color #RRGGBB
    description = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="projects")
    # Prepare for future Phase 2: schedules relationship
    schedules = relationship(
        "Schedule",
        back_populates="project",
        cascade="all, delete-orphan",
        lazy="dynamic"
    )

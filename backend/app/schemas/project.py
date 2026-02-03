"""Project schemas for request/response validation."""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator
import re


class ProjectCreate(BaseModel):
    """Schema for project creation request.

    Attributes:
        name: Project name (max 100 characters)
        color: Hex color code in #RRGGBB format
        description: Optional project description (max 500 characters)
    """

    name: str = Field(..., max_length=100)
    color: str = Field(..., pattern=r"^#[0-9A-Fa-f]{6}$")
    description: Optional[str] = Field(default=None, max_length=500)

    @field_validator("color")
    @classmethod
    def validate_hex_color(cls, v: str) -> str:
        """Validate hex color format."""
        if not re.match(r"^#[0-9A-Fa-f]{6}$", v):
            raise ValueError("Color must be a valid hex code in #RRGGBB format")
        return v.upper()  # Normalize to uppercase


class ProjectUpdate(BaseModel):
    """Schema for project update request.

    All fields are optional - only provided fields will be updated.

    Attributes:
        name: Project name (max 100 characters)
        color: Hex color code in #RRGGBB format
        description: Optional project description (max 500 characters)
    """

    name: Optional[str] = Field(default=None, max_length=100)
    color: Optional[str] = Field(default=None, pattern=r"^#[0-9A-Fa-f]{6}$")
    description: Optional[str] = Field(default=None, max_length=500)

    @field_validator("color")
    @classmethod
    def validate_hex_color(cls, v: Optional[str]) -> Optional[str]:
        """Validate hex color format if provided."""
        if v is not None:
            if not re.match(r"^#[0-9A-Fa-f]{6}$", v):
                raise ValueError("Color must be a valid hex code in #RRGGBB format")
            return v.upper()  # Normalize to uppercase
        return v


class ProjectResponse(BaseModel):
    """Schema for project response.

    Attributes:
        id: Project ID
        user_id: ID of the user who owns this project
        name: Project name
        color: Hex color code
        description: Project description (may be None)
        created_at: Timestamp when project was created
        updated_at: Timestamp when project was last updated (may be None)
    """

    id: int
    user_id: int
    name: str
    color: str
    description: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr

from app.models.user import User


class UserResponse(BaseModel):
    """Public user representation — never exposes password_hash."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: EmailStr
    avatar: str | None = None
    bio: str | None = None
    created_at: datetime


def to_user_response(user: User) -> UserResponse:
    return UserResponse.model_validate(user)

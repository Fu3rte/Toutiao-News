from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.modules.users.models import User


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: EmailStr
    avatar: str | None = None
    bio: str | None = None
    created_at: datetime


def to_user_response(user: User) -> UserResponse:
    return UserResponse.model_validate(user)


class FolderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    created_at: datetime


class CreateFolderRequest(BaseModel):
    name: str = Field(min_length=1, max_length=64)


class CollectionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    article_id: int
    folder_id: int | None = None
    created_at: datetime


class HistoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    category: str
    published_at: datetime | None = None


class LikedArticleItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    category: str
    author_id: int


class PaginatedResponse(BaseModel):
    code: int = 0
    total: int
    page: int
    page_size: int
    message: str = "ok"


PaginatedEnvelope = PaginatedResponse

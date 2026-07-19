"""Request and response schemas for the News module."""

from datetime import datetime

from pydantic import BaseModel, Field

from app.models.article import ArticleStatus
from app.schemas.user import UserResponse


class CreateArticleRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    content: str = Field(min_length=1)
    summary: str | None = Field(default=None, max_length=500)
    cover_image: str | None = Field(default=None, max_length=512)
    category: str = Field(min_length=1, max_length=64)
    status: ArticleStatus = ArticleStatus.PUBLISHED


class UpdateArticleRequest(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    content: str | None = Field(default=None, min_length=1)
    summary: str | None = Field(default=None, max_length=500)
    cover_image: str | None = Field(default=None, max_length=512)
    category: str | None = Field(default=None, min_length=1, max_length=64)
    status: ArticleStatus | None = None


class ArticleResponse(BaseModel):
    id: int
    title: str
    content: str
    summary: str | None
    cover_image: str | None
    category: str
    author_id: int
    author: UserResponse
    status: ArticleStatus
    published_at: datetime | None
    view_count: int
    like_count: int
    collect_count: int
    created_at: datetime
    updated_at: datetime


class ArticleListResponse(BaseModel):
    items: list[ArticleResponse]
    total: int
    page: int
    page_size: int

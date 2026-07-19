"""Request/response schemas for the user-resource endpoints (Phase 3).

Covers collections, collection-folders, history and liked-articles resources
under /users/me. Mirrors docs/openapi.yaml component definitions.
"""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# ── Folder ────────────────────────────────────────────────────────────────────

class FolderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    created_at: datetime


class CreateFolderRequest(BaseModel):
    name: str = Field(min_length=1, max_length=64)


# ── Collection ────────────────────────────────────────────────────────────────

class CollectionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    article_id: int
    folder_id: int | None = None
    created_at: datetime


# ── History (browse history returns article summaries) ────────────────────────

class HistoryItem(BaseModel):
    """Article-summary representation used by the history listing."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    category: str
    published_at: datetime | None = None


# ── Liked articles (article summaries) ────────────────────────────────────────

class LikedArticleItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    category: str
    author_id: int


# ── Generic paginated response (matches PaginatedEnvelope in openapi.yaml) ────

class PaginatedResponse(BaseModel):
    code: int = 0
    total: int
    page: int
    page_size: int
    message: str = "ok"


# Backwards-compatible alias.
PaginatedEnvelope = PaginatedResponse

"""
Current-user resource router.

Exposes /me and the /me/* user-resource endpoints (collections, folders,
history, likes). Mounted under the /users prefix in app.main, so a router
path of ``/me/collections`` becomes ``/users/me/collections``.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.core.errors import APIError
from app.core.responses import success
from app.models.users import User
from app.schemas.users import (
    CollectionResponse,
    CreateFolderRequest,
    FolderResponse,
    HistoryItem,
    LikedArticleItem,
    PaginatedResponse,
    to_user_response,
)
from app.services import users as user_service

router = APIRouter(prefix="/api/users", tags=["user"])


def _paginated(items: list, total: int, page: int, page_size: int) -> dict:
    """Build the ``{code,data:[...],total,page,page_size,message}`` envelope."""
    env = PaginatedResponse(total=total, page=page, page_size=page_size)
    data = env.model_dump()
    data["data"] = items
    return data


# ── Profile ──────────────────────────────────────────────────────────────────


@router.get("/me")
async def get_current_user_profile(
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    user = await db.get(User, int(current_user))
    if not user:
        raise APIError(20001, "Not logged in", 401)
    return success(to_user_response(user).model_dump())


# ── Folders ──────────────────────────────────────────────────────────────────


@router.get("/me/collection-folders")
async def list_folders(
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    folders = await user_service.list_folders(db, int(current_user))
    items = [FolderResponse.model_validate(f).model_dump() for f in folders]
    return success(items)


@router.post("/me/collection-folders")
async def create_folder(
    body: CreateFolderRequest,
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    try:
        folder = await user_service.create_folder(db, int(current_user), body.name)
    except user_service.UserError as e:
        raise APIError(e.code, e.message, e.http_status) from e
    return success(FolderResponse.model_validate(folder).model_dump())


# ── Collections ───────────────────────────────────────────────────────────────


@router.get("/me/collections")
async def list_collections(
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1, description="页码 (从 1 开始)"),
    page_size: int = Query(10, ge=1, le=50, description="每页条数"),
) -> dict:
    rows, total = await user_service.list_collections(
        db, int(current_user), page, page_size
    )
    items = [CollectionResponse.model_validate(r).model_dump() for r in rows]
    return _paginated(items, total, page, page_size)


# ── Likes ─────────────────────────────────────────────────────────────────────


@router.get("/me/liked-articles")
async def list_likes(
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1, description="页码 (从 1 开始)"),
    page_size: int = Query(10, ge=1, le=50, description="每页条数"),
) -> dict:
    articles, total = await user_service.list_likes(
        db, int(current_user), page, page_size
    )
    items = [LikedArticleItem.model_validate(a).model_dump() for a in articles]
    return _paginated(items, total, page, page_size)


# ── History ───────────────────────────────────────────────────────────────────


@router.get("/me/history")
async def list_history(
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1, description="页码 (从 1 开始)"),
    page_size: int = Query(10, ge=1, le=50, description="每页条数"),
) -> dict:
    articles, total = await user_service.list_history(
        db, int(current_user), page, page_size
    )
    items = [HistoryItem.model_validate(a).model_dump() for a in articles]
    return _paginated(items, total, page, page_size)


@router.delete("/me/history")
async def clear_history(
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    await user_service.clear_history(db, int(current_user))
    return success()

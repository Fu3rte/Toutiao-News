"""Current-user resource HTTP endpoints."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.core.errors import APIError
from app.core.responses import success
from app.modules.users import service
from app.modules.users.models import User
from app.modules.users.schemas import (
    CollectionResponse,
    CreateFolderRequest,
    FolderResponse,
    HistoryItem,
    LikedArticleItem,
    PaginatedResponse,
    to_user_response,
)

router = APIRouter()


def _paginated(items: list, total: int, page: int, page_size: int) -> dict:
    payload = PaginatedResponse(total=total, page=page, page_size=page_size).model_dump()
    payload["data"] = items
    return payload


@router.get("/me")
async def get_current_user_profile(
    current_user: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)
) -> dict:
    user = await db.get(User, int(current_user))
    if not user:
        raise APIError(20001, "Not logged in", 401)
    return success(to_user_response(user).model_dump())


@router.get("/me/collection-folders")
async def list_folders(
    current_user: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)
) -> dict:
    folders = await service.list_folders(db, int(current_user))
    return success([FolderResponse.model_validate(folder).model_dump() for folder in folders])


@router.post("/me/collection-folders")
async def create_folder(
    body: CreateFolderRequest,
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    try:
        folder = await service.create_folder(db, int(current_user), body.name)
    except service.UserError as exc:
        raise APIError(exc.code, exc.message, exc.http_status) from exc
    return success(FolderResponse.model_validate(folder).model_dump())


@router.get("/me/collections")
async def list_collections(
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1, description="页码 (从 1 开始)"),
    page_size: int = Query(10, ge=1, le=50, description="每页条数"),
) -> dict:
    rows, total = await service.list_collections(db, int(current_user), page, page_size)
    return _paginated(
        [CollectionResponse.model_validate(row).model_dump() for row in rows], total, page, page_size
    )


@router.get("/me/liked-articles")
async def list_likes(
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1, description="页码 (从 1 开始)"),
    page_size: int = Query(10, ge=1, le=50, description="每页条数"),
) -> dict:
    articles, total = await service.list_likes(db, int(current_user), page, page_size)
    return _paginated(
        [LikedArticleItem.model_validate(article).model_dump() for article in articles], total, page, page_size
    )


@router.get("/me/history")
async def list_history(
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1, description="页码 (从 1 开始)"),
    page_size: int = Query(10, ge=1, le=50, description="每页条数"),
) -> dict:
    articles, total = await service.list_history(db, int(current_user), page, page_size)
    return _paginated(
        [HistoryItem.model_validate(article).model_dump() for article in articles], total, page, page_size
    )


@router.delete("/me/history")
async def clear_history(
    current_user: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)
) -> dict:
    await service.clear_history(db, int(current_user))
    return success()

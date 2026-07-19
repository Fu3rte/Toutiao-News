"""News HTTP endpoints."""

from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db, get_optional_current_user
from app.core.errors import APIError
from app.core.responses import success
from app.modules.news import service
from app.modules.news.models import Article
from app.modules.news.schemas import (
    ArticleListResponse,
    ArticleResponse,
    CreateArticleRequest,
    UpdateArticleRequest,
)
from app.modules.users.models import User
from app.modules.users.schemas import to_user_response

router = APIRouter()


def _article_response(article: Article, author: User) -> dict:
    return ArticleResponse(
        id=article.id,
        title=article.title,
        content=article.content,
        summary=article.summary,
        cover_image=article.cover_image,
        category=article.category,
        author_id=article.author_id,
        author=to_user_response(author),
        status=article.status,
        published_at=article.published_at,
        view_count=article.view_count,
        like_count=article.like_count,
        collect_count=article.collect_count,
        created_at=article.created_at,
        updated_at=article.updated_at,
    ).model_dump(mode="json")


async def _current_author(db: AsyncSession, user_id: int) -> User:
    author = await db.get(User, user_id)
    if author is None:
        raise APIError(20001, "Not logged in", 401)
    return author


@router.get("")
async def list_articles(
    db: AsyncSession = Depends(get_db),
    category: str | None = Query(default=None, min_length=1, max_length=64),
    sort: Literal["latest", "hot"] = "latest",
    q: str | None = Query(default=None, min_length=1, max_length=200),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
) -> dict:
    rows, total = await service.list_articles(
        db, category=category, sort=sort, q=q, page=page, page_size=page_size
    )
    payload = ArticleListResponse(
        items=[_article_response(article, author) for article, author in rows],
        total=total,
        page=page,
        page_size=page_size,
    )
    return success(payload.model_dump(mode="json"))


@router.get("/{article_id}")
async def get_article(
    article_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: str | None = Depends(get_optional_current_user),
) -> dict:
    try:
        article, author = await service.get_article(
            db, article_id, int(current_user) if current_user else None
        )
    except service.NewsError as exc:
        raise APIError(exc.code, exc.message, exc.http_status) from exc
    return success(_article_response(article, author))


@router.post("")
async def create_article(
    body: CreateArticleRequest,
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    article = await service.create_article(db, int(current_user), body)
    return success(_article_response(article, await _current_author(db, int(current_user))))


@router.patch("/{article_id}")
async def update_article(
    article_id: int,
    body: UpdateArticleRequest,
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    try:
        article = await service.update_article(db, article_id, int(current_user), body)
    except service.NewsError as exc:
        raise APIError(exc.code, exc.message, exc.http_status) from exc
    return success(_article_response(article, await _current_author(db, int(current_user))))


@router.delete("/{article_id}")
async def delete_article(
    article_id: int,
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    try:
        await service.delete_article(db, article_id, int(current_user))
    except service.NewsError as exc:
        raise APIError(exc.code, exc.message, exc.http_status) from exc
    return success()

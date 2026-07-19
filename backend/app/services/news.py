"""News business operations, independent of FastAPI transport concerns."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import delete, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.article import Article, ArticleStatus
from app.models.collect import Collection, History, Like
from app.models.user import User
from app.schemas.article import CreateArticleRequest, UpdateArticleRequest


@dataclass
class NewsError(Exception):
    code: int
    message: str
    http_status: int


async def list_articles(
    db: AsyncSession,
    *,
    category: str | None,
    sort: str,
    q: str | None,
    page: int,
    page_size: int,
) -> tuple[list[tuple[Article, User]], int]:
    filters = [Article.status == ArticleStatus.PUBLISHED]
    if category:
        filters.append(Article.category == category)
    if q:
        pattern = f"%{q}%"
        filters.append(or_(Article.title.like(pattern), Article.content.like(pattern)))

    total = int(
        await db.scalar(select(func.count()).select_from(Article).where(*filters)) or 0
    )
    order_by = (
        (Article.view_count.desc(), Article.published_at.desc(), Article.id.desc())
        if sort == "hot"
        else (Article.published_at.desc(), Article.id.desc())
    )
    result = await db.execute(
        select(Article, User)
        .join(User, Article.author_id == User.id)
        .where(*filters)
        .order_by(*order_by)
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    return list(result.all()), total


async def get_article(
    db: AsyncSession, article_id: int, viewer_id: int | None
) -> tuple[Article, User]:
    result = await db.execute(
        select(Article, User).join(User, Article.author_id == User.id).where(Article.id == article_id)
    )
    row = result.one_or_none()
    if row is None:
        raise NewsError(30002, "Article not found", 404)

    article, author = row
    if article.status != ArticleStatus.PUBLISHED and article.author_id != viewer_id:
        raise NewsError(30002, "Article not found", 404)

    article.view_count += 1
    if viewer_id is not None:
        history = await db.scalar(
            select(History).where(History.user_id == viewer_id, History.article_id == article.id)
        )
        if history is None:
            db.add(History(user_id=viewer_id, article_id=article.id))
        else:
            history.viewed_at = datetime.now()
    await db.commit()
    await db.refresh(article)
    return article, author


async def create_article(
    db: AsyncSession, author_id: int, payload: CreateArticleRequest
) -> Article:
    article = Article(author_id=author_id, **payload.model_dump())
    if article.status == ArticleStatus.PUBLISHED:
        article.published_at = datetime.now()
    db.add(article)
    await db.commit()
    await db.refresh(article)
    return article


async def update_article(
    db: AsyncSession, article_id: int, author_id: int, payload: UpdateArticleRequest
) -> Article:
    article = await _get_owned_article(db, article_id, author_id)
    changes = payload.model_dump(exclude_unset=True)
    for field, value in changes.items():
        setattr(article, field, value)
    if article.status == ArticleStatus.PUBLISHED and article.published_at is None:
        article.published_at = datetime.now()
    await db.commit()
    await db.refresh(article)
    return article


async def delete_article(db: AsyncSession, article_id: int, author_id: int) -> None:
    article = await _get_owned_article(db, article_id, author_id)
    await db.execute(delete(Collection).where(Collection.article_id == article.id))
    await db.execute(delete(History).where(History.article_id == article.id))
    await db.execute(delete(Like).where(Like.article_id == article.id))
    await db.delete(article)
    await db.commit()


async def _get_owned_article(db: AsyncSession, article_id: int, author_id: int) -> Article:
    article = await db.get(Article, article_id)
    if article is None:
        raise NewsError(30002, "Article not found", 404)
    if article.author_id != author_id:
        raise NewsError(20004, "Permission denied", 403)
    return article

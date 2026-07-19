"""Current-user resource business logic."""

from __future__ import annotations

from dataclasses import dataclass

from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.news.models import Article
from app.modules.users.models import Collection, CollectionFolder, History, Like


@dataclass
class UserError(Exception):
    code: int
    message: str
    http_status: int


async def list_folders(db: AsyncSession, user_id: int) -> list[CollectionFolder]:
    rows = await db.scalars(
        select(CollectionFolder)
        .where(CollectionFolder.user_id == user_id)
        .order_by(CollectionFolder.created_at.asc())
    )
    return list(rows.all())


async def create_folder(db: AsyncSession, user_id: int, name: str) -> CollectionFolder:
    folder = CollectionFolder(user_id=user_id, name=name)
    db.add(folder)
    try:
        await db.commit()
    except Exception as exc:
        await db.rollback()
        raise UserError(30005, "Folder name conflict", 400) from exc
    await db.refresh(folder)
    return folder


async def list_collections(
    db: AsyncSession, user_id: int, page: int, page_size: int
) -> tuple[list[Collection], int]:
    total = await db.scalar(
        select(func.count()).select_from(Collection).where(Collection.user_id == user_id)
    ) or 0
    rows = await db.scalars(
        select(Collection)
        .where(Collection.user_id == user_id)
        .order_by(Collection.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    return list(rows.all()), int(total)


async def list_likes(
    db: AsyncSession, user_id: int, page: int, page_size: int
) -> tuple[list[Article], int]:
    like_subquery = (
        select(Like.article_id)
        .where(Like.user_id == user_id)
        .order_by(Like.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .subquery()
    )
    total = await db.scalar(select(func.count()).select_from(Like).where(Like.user_id == user_id)) or 0
    rows = await db.scalars(select(Article).where(Article.id.in_(select(like_subquery.c.article_id))))
    article_by_id = {article.id: article for article in rows.all()}
    ordered_ids = await db.scalars(select(like_subquery.c.article_id))
    return [article_by_id[article_id] for article_id in ordered_ids.all() if article_id in article_by_id], int(total)


async def list_history(
    db: AsyncSession, user_id: int, page: int, page_size: int
) -> tuple[list[Article], int]:
    history_subquery = (
        select(History.article_id)
        .where(History.user_id == user_id)
        .order_by(History.viewed_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .subquery()
    )
    total = await db.scalar(select(func.count()).select_from(History).where(History.user_id == user_id)) or 0
    rows = await db.scalars(select(Article).where(Article.id.in_(select(history_subquery.c.article_id))))
    article_by_id = {article.id: article for article in rows.all()}
    ordered_ids = await db.scalars(select(history_subquery.c.article_id))
    return [article_by_id[article_id] for article_id in ordered_ids.all() if article_id in article_by_id], int(total)


async def clear_history(db: AsyncSession, user_id: int) -> int:
    result = await db.execute(delete(History).where(History.user_id == user_id))
    await db.commit()
    return result.rowcount or 0

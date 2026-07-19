"""User-resource business logic: collections, folders, history, likes.

Transport-agnostic — routers map results/errors into HTTP envelopes.
"""

from __future__ import annotations

from dataclasses import dataclass

from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.article import Article
from app.models.collect import Collection, CollectionFolder, History, Like


# ── Error type (mirrors app.services.auth.AuthError) ──────────────────────────
@dataclass
class UserError(Exception):
    code: int
    message: str
    http_status: int


# ── Folders ───────────────────────────────────────────────────────────────────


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


# ── Collections ───────────────────────────────────────────────────────────────


async def list_collections(
    db: AsyncSession, user_id: int, page: int, page_size: int
) -> tuple[list[Collection], int]:
    offset = (page - 1) * page_size
    total = await db.scalar(
        select(func.count()).select_from(Collection).where(Collection.user_id == user_id)
    ) or 0
    rows = await db.scalars(
        select(Collection)
        .where(Collection.user_id == user_id)
        .order_by(Collection.created_at.desc())
        .offset(offset)
        .limit(page_size)
    )
    return list(rows.all()), int(total)


# ── Likes ─────────────────────────────────────────────────────────────────────


async def list_likes(
    db: AsyncSession, user_id: int, page: int, page_size: int
) -> tuple[list[Article], int]:
    offset = (page - 1) * page_size

    like_subq = (
        select(Like.article_id)
        .where(Like.user_id == user_id)
        .order_by(Like.created_at.desc())
        .offset(offset)
        .limit(page_size)
        .subquery()
    )
    total = await db.scalar(
        select(func.count()).select_from(Like).where(Like.user_id == user_id)
    ) or 0

    rows = await db.scalars(
        select(Article).where(Article.id.in_(select(like_subq.c.article_id)))
    )
    article_by_id = {a.id: a for a in rows.all()}

    ordered_ids = await db.scalars(select(like_subq.c.article_id))
    ordered = [article_by_id[aid] for aid in ordered_ids.all() if aid in article_by_id]
    return ordered, int(total)


# ── History ───────────────────────────────────────────────────────────────────


async def list_history(
    db: AsyncSession, user_id: int, page: int, page_size: int
) -> tuple[list[Article], int]:
    offset = (page - 1) * page_size

    hist_subq = (
        select(History.article_id)
        .where(History.user_id == user_id)
        .order_by(History.viewed_at.desc())
        .offset(offset)
        .limit(page_size)
        .subquery()
    )
    total = await db.scalar(
        select(func.count()).select_from(History).where(History.user_id == user_id)
    ) or 0

    rows = await db.scalars(
        select(Article).where(Article.id.in_(select(hist_subq.c.article_id)))
    )
    article_by_id = {a.id: a for a in rows.all()}

    ordered_ids = await db.scalars(select(hist_subq.c.article_id))
    ordered = [article_by_id[aid] for aid in ordered_ids.all() if aid in article_by_id]
    return ordered, int(total)


async def clear_history(db: AsyncSession, user_id: int) -> int:
    result = await db.execute(delete(History).where(History.user_id == user_id))
    await db.commit()
    return result.rowcount or 0

"""
Auth business logic: register / login / refresh / logout / password reset.

This module is transport-agnostic — routers call these functions and map
results/errors into HTTP responses. Keeping it free of FastAPI imports
makes it testable without an ASGI test client.
"""

from __future__ import annotations

import secrets
from dataclasses import dataclass

import jwt
import redis.asyncio as redis
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_token_pair,
    hash_password,
    verify_password,
    verify_token,
)
from app.models.users import User

# ── Redis token blacklist ────────────────────────────────────────────────────
# Access and refresh tokens created together share a session id. Logging out
# revokes that id in Redis, so the documented DELETE session endpoint needs no
# undeclared refresh-token request body.

_blacklist_prefix = "session_blacklist:"
_blacklist_ttl = settings.REFRESH_TOKEN_EXPIRE_SECONDS


async def _redis() -> redis.Redis:
    return redis.from_url(settings.REDIS_URL, decode_responses=True)


def _blacklist_key(session_id: str) -> str:
    return f"{_blacklist_prefix}{session_id}"


async def revoke_session(session_id: str) -> None:
    r = await _redis()
    await r.set(_blacklist_key(session_id), "1", ex=_blacklist_ttl)
    await r.aclose()


async def is_session_revoked(session_id: str) -> bool:
    r = await _redis()
    exists = await r.exists(_blacklist_key(session_id))
    await r.aclose()
    return bool(exists)


# ── Error type ────────────────────────────────────────────────────────────────
# Routers translate these into the error-code envelopes defined in openapi.yaml.


@dataclass
class AuthError(Exception):
    """Lightweight, transport-agnostic error carrier."""

    code: int
    message: str
    http_status: int


# ── Password reset token store (in-memory, dev-only) ──────────────────────────
# TODO: persist in Redis/DB for production multi-instance deployments.
_reset_tokens: dict[str, str] = {}  # token -> email


# ── Core operations ───────────────────────────────────────────────────────────


async def register(db: AsyncSession, username: str, email: str, password: str) -> User:
    if await db.scalar(select(User).where(User.username == username)):
        raise AuthError(30004, "Username taken", 400)
    if await db.scalar(select(User).where(User.email == email)):
        raise AuthError(30005, "Email taken", 400)

    user = User(
        username=username,
        email=email,
        password_hash=hash_password(password),
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


async def login(db: AsyncSession, username: str, password: str) -> tuple[User, str, str]:
    user = await db.scalar(select(User).where(User.username == username))
    if not user or not verify_password(password, user.password_hash):
        raise AuthError(30006, "Wrong password", 401)

    access, refresh = create_token_pair(str(user.id))
    return user, access, refresh


async def refresh(refresh_token: str) -> str:
    try:
        payload = verify_token(refresh_token)
    except jwt.ExpiredSignatureError as exc:
        raise AuthError(20002, "Token expired", 401) from exc
    except jwt.InvalidTokenError as exc:
        raise AuthError(20003, "Token invalid", 401) from exc

    if payload.get("type") != "refresh":
        raise AuthError(20003, "Token invalid", 401)

    user_id = str(payload.get("sub", ""))
    session_id = str(payload.get("sid", ""))
    if not user_id or not session_id:
        raise AuthError(20003, "Token invalid", 401)
    if await is_session_revoked(session_id):
        raise AuthError(20002, "Token expired", 401)

    return create_access_token(user_id, session_id)


async def logout(session_id: str) -> None:
    await revoke_session(session_id)


async def forgot_password(db: AsyncSession, email: str) -> None:
    """Always succeeds silently (enumeration protection). Emits a reset token."""
    user = await db.scalar(select(User).where(User.email == email))
    if user:
        token = secrets.token_urlsafe(32)
        _reset_tokens[token] = email


async def reset_password(db: AsyncSession, token: str, new_password: str) -> None:
    email = _reset_tokens.pop(token, None)
    if not email:
        raise AuthError(10002, "Invalid or expired token", 400)

    user = await db.scalar(select(User).where(User.email == email))
    if not user:
        raise AuthError(30001, "User not found", 400)

    user.password_hash = hash_password(new_password)
    await db.commit()

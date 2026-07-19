from collections.abc import AsyncGenerator

import jwt
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db as _get_db_session
from app.core.errors import APIError
from app.core.security import verify_token
from app.modules.auth.service import is_session_revoked

bearer_scheme = HTTPBearer(auto_error=False)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async for session in _get_db_session():
        yield session


async def get_current_access_token(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> dict:
    """Validate an access token and return its verified payload."""
    if credentials is None:
        raise APIError(20001, "Not logged in", 401)

    try:
        payload = verify_token(credentials.credentials)
    except jwt.ExpiredSignatureError as exc:
        raise APIError(20002, "Token expired", 401) from exc
    except jwt.InvalidTokenError as exc:
        raise APIError(20003, "Token invalid", 401) from exc

    if payload.get("type") != "access" or not payload.get("sub") or not payload.get("sid"):
        raise APIError(20003, "Token invalid", 401)
    if await is_session_revoked(payload["sid"]):
        raise APIError(20002, "Token expired", 401)

    return payload


async def get_current_user(
    payload: dict = Depends(get_current_access_token),
) -> str:
    return payload["sub"]


async def get_optional_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> str | None:
    """Return the authenticated user when a bearer token is supplied."""
    if credentials is None:
        return None
    payload = await get_current_access_token(credentials)
    return payload["sub"]

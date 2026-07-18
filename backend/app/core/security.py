from datetime import datetime, timedelta, timezone
from secrets import token_urlsafe
from typing import Any

import jwt
import bcrypt

from app.core.config import settings

ALGORITHM = "HS256"

# ── Password hashing ─────────────────────────────────────────────────────────


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


# ── JWT tokens ───────────────────────────────────────────────────────────────

ACCESS_TOKEN_TYPE = "access"
REFRESH_TOKEN_TYPE = "refresh"


def _create_token(
    subject: str, token_type: str, expires_delta: timedelta, session_id: str
) -> str:
    expire = datetime.now(timezone.utc) + expires_delta
    payload = {
        "sub": subject,
        "type": token_type,
        "sid": session_id,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=ALGORITHM)


def create_access_token(subject: str, session_id: str) -> str:
    return _create_token(
        subject,
        ACCESS_TOKEN_TYPE,
        timedelta(seconds=settings.ACCESS_TOKEN_EXPIRE_SECONDS),
        session_id,
    )


def create_refresh_token(subject: str, session_id: str) -> str:
    return _create_token(
        subject,
        REFRESH_TOKEN_TYPE,
        timedelta(seconds=settings.REFRESH_TOKEN_EXPIRE_SECONDS),
        session_id,
    )


def create_token_pair(subject: str) -> tuple[str, str]:
    session_id = token_urlsafe(24)
    return (
        create_access_token(subject, session_id),
        create_refresh_token(subject, session_id),
    )


def verify_token(token: str) -> dict[str, Any]:
    """Decode and verify a JWT. Raises jwt.InvalidTokenError on failure."""
    return jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])

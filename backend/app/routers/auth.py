"""
Auth router — register / login / refresh / logout / password reset.

Maps the transport-agnostic app.services.auth operations onto FastAPI
endpoints and the error-code envelopes defined in openapi.yaml.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_access_token, get_db
from app.core.errors import APIError
from app.core.responses import success
from app.schemas.auth import (
    ForgotPasswordRequest,
    LoginRequest,
    RefreshRequest,
    RefreshResponse,
    RegisterRequest,
    ResetPasswordRequest,
    TokenPair,
)
from app.schemas.users import to_user_response
from app.services import auth as auth_service

router = APIRouter(prefix="/api", tags=["auth"])


@router.post("/register")
async def register_user(body: RegisterRequest, db: AsyncSession = Depends(get_db)):
    try:
        user = await auth_service.register(db, body.username, body.email, body.password)
    except auth_service.AuthError as e:
        raise APIError(e.code, e.message, e.http_status) from e

    return success(to_user_response(user))


@router.post("/sessions")
async def create_session(body: LoginRequest, db: AsyncSession = Depends(get_db)):
    try:
        user, access, refresh = await auth_service.login(
            db, body.username, body.password
        )
    except auth_service.AuthError as e:
        raise APIError(e.code, e.message, e.http_status) from e

    return success(
        TokenPair(
            access_token=access,
            refresh_token=refresh,
            token_type="bearer",
        ).model_dump()
    )


@router.post("/access-tokens")
async def refresh_access_token(body: RefreshRequest):
    try:
        access = await auth_service.refresh(body.refresh_token)
    except auth_service.AuthError as e:
        raise APIError(e.code, e.message, e.http_status) from e

    return success(
        RefreshResponse(access_token=access, token_type="bearer").model_dump()
    )


@router.delete("/sessions/current")
async def delete_current_session(
    payload: dict = Depends(get_current_access_token),
):
    await auth_service.logout(payload["sid"])
    return success()


@router.post(
    "/password-reset-requests",
)
async def create_password_reset_request(
    body: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)
):
    await auth_service.forgot_password(db, body.email)
    return success()


@router.post("/password-resets")
async def create_password_reset(
    body: ResetPasswordRequest, db: AsyncSession = Depends(get_db)
):
    try:
        await auth_service.reset_password(db, body.token, body.new_password)
    except auth_service.AuthError as e:
        raise APIError(e.code, e.message, e.http_status) from e

    return success()

from contextlib import asynccontextmanager

import logging

from fastapi import FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

from app.core.database import Base, engine
from app.core.errors import APIError
from app.modules.auth.router import router as auth_router
from app.modules.news.router import router as news_router
from app.modules.users.router import router as users_router

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create tables if they don't exist.
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Shutdown
    await engine.dispose()


app = FastAPI(
    title="Toutiao-News API",
    version="1.0.0",
    lifespan=lifespan,
)


@app.exception_handler(APIError)
async def api_error_handler(_: Request, exc: APIError) -> JSONResponse:
    body = {"code": exc.code, "message": exc.message}
    if exc.detail is not None:
        body["detail"] = exc.detail
    return JSONResponse(status_code=exc.status_code, content=body)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=400,
        content={"code": 10002, "message": "Invalid request", "detail": exc.errors()},
    )


@app.exception_handler(HTTPException)
async def http_error_handler(_: Request, exc: HTTPException) -> JSONResponse:
    if isinstance(exc.detail, dict) and {"code", "message"} <= exc.detail.keys():
        return JSONResponse(status_code=exc.status_code, content=exc.detail)
    return JSONResponse(
        status_code=exc.status_code,
        content={"code": 10002, "message": str(exc.detail)},
    )


@app.exception_handler(Exception)
async def unexpected_error_handler(_: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled API exception", exc_info=exc)
    return JSONResponse(
        status_code=500,
        content={"code": 50001, "message": "Internal server error"},
    )

# ── Security headers ──────────────────────────────────────────────────────────
# HSTS: force browsers to always use HTTPS for this host (1 year, include subdomains).
# X-Content-Type-Options: stop MIME-type sniffing.
# X-Frame-Options: prevent clickjacking.
# Referrer-Policy: limit referrer leakage to same-origin.
# NOTE: HTTPSRedirectMiddleware is intentionally NOT applied here — the dev server
# runs on plain HTTP, and production TLS is terminated at the reverse proxy
# (nginx/Caddy). Add HTTPSRedirectMiddleware in production if TLS terminates here.

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        response = await call_next(request)
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "same-origin"
        return response


app.add_middleware(SecurityHeadersMiddleware)

# ── Routers ───────────────────────────────────────────────────────────────────

app.include_router(auth_router, prefix="/api", tags=["auth"])
app.include_router(users_router, prefix="/users", tags=["user"])
app.include_router(news_router, prefix="/api/news", tags=["news"])

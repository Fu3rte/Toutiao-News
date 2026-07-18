from dataclasses import dataclass


@dataclass
class APIError(Exception):
    """Application error rendered as the API's standard error envelope."""

    code: int
    message: str
    status_code: int
    detail: object | None = None

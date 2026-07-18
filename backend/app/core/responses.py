from typing import Any


def success(data: Any = None) -> dict[str, Any]:
    return {"code": 0, "data": data, "message": "ok"}

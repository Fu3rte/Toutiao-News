from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # JWT — must be >= 32 bytes for HS256. Override in production via env.
    SECRET_KEY: str = "dev-secret-change-me-please-use-a-long-random-key"

    # MySQL (async)
    DATABASE_URL: str = (
        "mysql+aiomysql://toutiao:toutiao123456@127.0.0.1:3306/toutiao?charset=utf8mb4"
    )

    # Redis
    REDIS_URL: str = "redis://:redis123456@127.0.0.1:6379/0"

    # Token lifetimes (seconds)
    ACCESS_TOKEN_EXPIRE_SECONDS: int = 15 * 60  # 15 minutes
    REFRESH_TOKEN_EXPIRE_SECONDS: int = 7 * 24 * 3600  # 7 days


settings = Settings()

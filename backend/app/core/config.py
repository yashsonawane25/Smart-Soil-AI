import os
from pydantic_settings import BaseSettings
from pydantic import Field

class Settings(BaseSettings):
    POSTGRES_USER: str = Field(default="postgres")
    POSTGRES_PASSWORD: str = Field(default="postgres_password_123")
    POSTGRES_DB: str = Field(default="smartsoil")
    POSTGRES_HOST: str = Field(default="127.0.0.1")
    POSTGRES_PORT: int = Field(default=5432)

    JWT_SECRET: str = Field(default="super_secret_jwt_key_that_is_at_least_32_characters_long_for_security")
    JWT_ALGORITHM: str = Field(default="HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=60)
    REFRESH_TOKEN_EXPIRE_DAYS: int = Field(default=7)

    APP_ENV: str = Field(default="development")
    API_RATE_LIMIT: int = Field(default=100)
    TELEMETRY_INTERVAL_SECONDS: int = Field(default=5)
    WS_BROADCAST_ROOM: str = Field(default="sensor_telemetry")

    DB_ENGINE: str = Field(default="sqlite") # "postgres" or "sqlite"

    @property
    def DATABASE_URL(self) -> str:
        if self.DB_ENGINE == "sqlite":
            return "sqlite:///./smartsoil.db"
        return f"postgresql://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_HOST}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

    @property
    def ASYNC_DATABASE_URL(self) -> str:
        if self.DB_ENGINE == "sqlite":
            return "sqlite+aiosqlite:///./smartsoil.db"
        return f"postgresql+asyncpg://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_HOST}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

    class Config:
        env_file = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))), ".env")
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()

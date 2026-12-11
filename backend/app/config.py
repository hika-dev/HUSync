from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import AnyHttpUrl, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import make_url


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[1] / ".env",
        env_prefix="HUSYNC_",
        hide_input_in_errors=True,
    )

    database_url: str
    env: Literal["local", "production"] = "production"
    dev_auth: bool = False
    seed_test: bool = False
    frontend_origin: AnyHttpUrl = AnyHttpUrl("http://127.0.0.1:5173")

    @model_validator(mode="after")
    def validate_environment(self):
        database = make_url(self.database_url)
        if database.drivername != "postgresql+psycopg":
            raise ValueError("Use the postgresql+psycopg database driver.")
        if self.dev_auth or self.seed_test:
            if self.env != "local" or database.host != "127.0.0.1" or database.query:
                raise ValueError("Development flags require local mode and a loopback database URL.")
        if self.dev_auth and str(self.frontend_origin).rstrip("/") != "http://127.0.0.1:5173":
            raise ValueError("Development auth requires http://127.0.0.1:5173.")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()

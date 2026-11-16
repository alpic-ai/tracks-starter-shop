from pathlib import Path

from pydantic_settings import BaseSettings

BACKEND_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    database_url: str = f"sqlite:///{BACKEND_DIR / 'shop.db'}"
    secret_key: str = "dev-only-secret-change-me"
    admin_password: str = "admin"
    seed_file: Path = BACKEND_DIR.parent / "seed.json"


settings = Settings()

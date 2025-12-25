from pydantic_settings import BaseSettings
from typing import Optional, List
import json

class Settings(BaseSettings):
    # === БАЗА ДАННЫХ ===
    # PostgreSQL подключение
    DB_HOST: str = "localhost"
    DB_PORT: int = 5432
    DB_NAME: str = "courseworkDB"
    DB_USER: str = "postgres"
    DB_PASSWORD: str = "1234"
    
    # === БЕЗОПАСНОСТЬ ===
    SECRET_KEY: str = "your-secret-key-change-this-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # === ПРИЛОЖЕНИЕ ===
    APP_NAME: str = "Essay Scoring System"
    VERSION: str = "1.0.0"
    DEBUG: bool = True
    
    # === ФАЙЛЫ ===
    MAX_UPLOAD_SIZE: int = 10 * 1024 * 1024  # 10MB
    ALLOWED_EXTENSIONS: List[str] = [".txt", ".docx", ".pdf"]
    
    @property
    def DATABASE_URL(self) -> str:
        """URL для подключения к PostgreSQL"""
        return f"postgresql://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        # Добавьте парсер для списка
        @classmethod
        def parse_env_var(cls, field_name: str, raw_val: str):
            if field_name == "ALLOWED_EXTENSIONS":
                # Пробуем как JSON
                try:
                    return json.loads(raw_val)
                except json.JSONDecodeError:
                    # Если не JSON, разделяем по запятой
                    return [ext.strip() for ext in raw_val.split(",") if ext.strip()]
            return raw_val

settings = Settings()
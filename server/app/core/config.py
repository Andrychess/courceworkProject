# app/config.py
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # JWT настройки
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # База данных
    DATABASE_URL: str = "postgresql://user:password@localhost/essay_grader"
    
    # Настройки приложения
    PROJECT_NAME: str = "Essay Grader API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # CORS настройки
    BACKEND_CORS_ORIGINS: list = ["http://localhost:3000", "http://localhost:8080"]
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
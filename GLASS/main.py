# app/main.py
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import Optional, List
import datetime

from app.core.config import settings
from app.database import get_db, engine
from app import models, schemas, crud

app = FastAPI(
    title="Essay Scoring System API",
    version="1.0",
    description="API для системы автоматизированной оценки письменных работ",
    docs_url="/docs",
    redoc_url="/redoc"
)

# ========== CORS НАСТРОЙКА ==========
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"]
)

# ========== БАЗОВЫЕ ЭНДПОИНТЫ ==========
@app.get("/")
async def root():
    return {
        "message": "✅ Essay Scoring System API работает!",
        "version": "1.0",
        "database": settings.DB_NAME,
        "docs": "/docs"
    }

@app.get("/api/health")
async def health_check():
    try:
        with engine.connect() as conn:
            conn.execute("SELECT 1")
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"
    
    return {
        "status": "healthy",
        "timestamp": datetime.datetime.now().isoformat(),
        "service": "essay-scoring-api",
        "database": db_status
    }

@app.get("/api/tables")
async def get_tables():
    """Получить список таблиц в БД"""
    try:
        with engine.connect() as conn:
            # Используем правильный синтаксис для SQLAlchemy 2.0
            from sqlalchemy import text
            
            result = conn.execute(text("""
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public'
                ORDER BY table_name;
            """))
            tables = [row[0] for row in result.fetchall()]
        
        return {
            "database": settings.DB_NAME,
            "tables": tables,
            "count": len(tables)
        }
    except Exception as e:
        # Логируем ошибку для отладки
        import logging
        logging.error(f"Ошибка при получении таблиц: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    
# ========== ПОДКЛЮЧЕНИЕ РОУТЕРОВ ==========
try:
    from app.api.endpoints import auth, users, courses, assignments, essays, analysis, classification  
    
    app.include_router(auth, prefix="/api/auth", tags=["Аутентификация"])
    app.include_router(users, prefix="/api/users", tags=["Пользователи"])
    app.include_router(courses, prefix="/api/courses", tags=["Курсы"])
    app.include_router(assignments, prefix="/api/assignments", tags=["Задания"])
    app.include_router(essays, prefix="/api/essays", tags=["Работы"])
    app.include_router(analysis, prefix="/api/analysis", tags=["Анализ"])
    app.include_router(classification, prefix="/api/classification", tags=["Классификация"])
    
    print("✅ Все роутеры подключены")
except ImportError as e:
    print(f"⚠️  Некоторые роутеры не подключены: {e}")

# ========== ТЕСТОВЫЕ ЭНДПОИНТЫ ДЛЯ ПРОВЕРКИ БД ==========
@app.get("/api/test/users")
async def test_users(db: Session = Depends(get_db)):
    """Тестовый эндпоинт для проверки работы с пользователями"""
    try:
        users = db.query(models.User).limit(5).all()
        return {
            "count": len(users),
            "users": [
                {
                    "id": u.id,
                    "name": u.name,
                    "email": u.email,
                    "role": u.role
                } for u in users
            ]
        }
    except Exception as e:
        return {"error": str(e)}

@app.post("/api/test/create-user")
async def test_create_user(
    user_data: dict,
    db: Session = Depends(get_db)
):
    """Тестовый эндпоинт для создания пользователя"""
    try:
        user_schema = schemas.UserCreate(
            name=user_data.get("name", "Тестовый пользователь"),
            email=user_data.get("email", f"test{datetime.datetime.now().timestamp()}@example.com"),
            password=user_data.get("password", "test123"),
            role=user_data.get("role", "student"),
            group=user_data.get("group", "test-group")
        )
        
        user = crud.create_user(db=db, user=user_schema)
        return {
            "message": "Пользователь создан",
            "user": {
                "id": user.id,
                "name": user.name,
                "email": user.email
            }
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/test/db-check")
async def test_db_check():
    """Тестовый эндпоинт для проверки БД"""
    try:
        with engine.connect() as conn:
            from sqlalchemy import text
            
            # Простая проверка
            result = conn.execute(text("SELECT version()"))
            version = result.fetchone()[0]
            
            return {
                "database": settings.DB_NAME,
                "version": version.split(',')[0],
                "status": "ok",
                "message": "База данных доступна"
            }
    except Exception as e:
        return {"error": str(e), "status": "error"}

if __name__ == "__main__":
    import uvicorn
    print(f"🚀 Сервер запущен: http://localhost:8000")
    print(f"📚 Документация: http://localhost:8000/docs")
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
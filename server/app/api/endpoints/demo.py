# app/api/endpoints/demo.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any, List

from app import crud
from app.database import get_db
from app.core.security import get_password_hash

router = APIRouter(tags=["Демо данные"])

@router.get("/demo/users")
async def get_demo_users(db: Session = Depends(get_db)):
    """Получить демо пользователей с подсказками паролей"""
    
    demo_users_info = [
        {
            "email": "admin@example.com",
            "name": "Администратор системы",
            "role": "admin",
            "group": "Администрация",
            "password_hint": "admin123",
            "description": "Полный доступ ко всем функциям системы"
        },
        {
            "email": "teacher@example.com",
            "name": "Иванов Иван Иванович",
            "role": "teacher", 
            "group": "Кафедра информатики",
            "password_hint": "teacher123",
            "description": "Может создавать курсы, задания, проверять работы"
        },
        {
            "email": "student@example.com",
            "name": "Петров Петр Петрович",
            "role": "student",
            "group": "ИВБО-01-21",
            "password_hint": "student123",
            "description": "Может отправлять работы и просматривать результаты"
        }
    ]
    
    result = []
    for user_info in demo_users_info:
        user = crud.get_user_by_email(db, email=user_info["email"])
        
        if user:
            # Пользователь существует в БД
            result.append({
                **user_info,
                "exists_in_db": True,
                "db_id": user.id,
                "created_at": user.created_at.isoformat() if user.created_at else None
            })
        else:
            # Пользователя нет в БД
            result.append({
                **user_info,
                "exists_in_db": False,
                "note": "Не найден в базе данных. Запустите init_db.py для создания."
            })
    
    return {
        "demo_users": result,
        "total": len(result),
        "instructions": [
            "1. Для создания пользователей запустите: python init_db.py",
            "2. Все пароли хранятся в зашифрованном виде в БД",
            "3. Эти аккаунты предназначены только для тестирования"
        ]
    }

@router.post("/demo/create-test-users")
async def create_test_users(db: Session = Depends(get_db)):
    """Создать тестовых пользователей (для разработки)"""
    
    test_users = [
        {
            "name": "Администратор системы",
            "email": "admin@example.com",
            "password": "admin123",
            "role": "admin",
            "group": "Администрация"
        },
        {
            "name": "Преподаватель Иванов",
            "email": "teacher@example.com", 
            "password": "teacher123",
            "role": "teacher",
            "group": "Кафедра информатики"
        },
        {
            "name": "Студент Петров",
            "email": "student@example.com",
            "password": "student123",
            "role": "student",
            "group": "ИВБО-01-21"
        }
    ]
    
    created_users = []
    errors = []
    
    for user_data in test_users:
        try:
            # Проверяем, существует ли пользователь
            existing_user = crud.get_user_by_email(db, email=user_data["email"])
            
            if existing_user:
                errors.append(f"Пользователь {user_data['email']} уже существует")
                continue
            
            # Создаем пользователя
            from app.schemas import UserCreate
            user_create = UserCreate(**user_data)
            user = crud.create_user(db=db, user=user_create)
            
            created_users.append({
                "email": user.email,
                "name": user.name,
                "role": user.role
            })
            
        except Exception as e:
            errors.append(f"Ошибка создания {user_data['email']}: {str(e)}")
    
    return {
        "created": created_users,
        "errors": errors,
        "total_created": len(created_users),
        "message": "Тестовые пользователи созданы" if created_users else "Ошибка создания"
    }
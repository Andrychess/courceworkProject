#!/usr/bin/env python3
"""
Скрипт для инициализации локальной БД.
Запуск: python init_db.py
"""

import sys
import os
from pathlib import Path

# Добавляем путь к проекту
sys.path.append(str(Path(__file__).parent))

from app.database import engine, Base, SessionLocal
from app import models
from app.crud import create_user
from app.schemas import UserCreate, UserRole
from app.core.security import get_password_hash

def init_database():
    """Создание таблиц и начальных данных"""
    print("🔧 Инициализация базы данных...")
    
    # Создаем таблицы
    Base.metadata.create_all(bind=engine)
    print("✅ Таблицы созданы")
    
    # Создаем начальные данные
    db = SessionLocal()
    try:
        # Проверяем, есть ли уже администратор
        from app.crud import get_user_by_email
        admin = get_user_by_email(db, "admin@example.com")
        
        # if not admin:
        #     # Создаем администратора
        #     admin_user = UserCreate(
        #         name="Администратор",
        #         email="admin@example.com",
        #         password="admin123",  # В продакшене сменить!
        #         role=UserRole.ADMIN,
        #         group="Администрация"
        #     )
        #     create_user(db, admin_user)
        #     print("✅ Администратор создан (admin@example.com / admin123)")
        
        # Создаем тестового преподавателя
        teacher = get_user_by_email(db, "teacher@example.com")
        if not teacher:
            teacher_user = UserCreate(
                name="Иванов Иван Иванович",
                email="teacherTEST@example.com",
                password="teacher123",
                role=UserRole.TEACHER,
                group="Кафедра информатики"
            )
            create_user(db, teacher_user)
            print("✅ Преподаватель создан (teacher@example.com / teacher123)")
        
        # Создаем тестового студента
        # student = get_user_by_email(db, "student@example.com")
        # if not student:
        #     student_user = UserCreate(
        #         name="Петров Петр Петрович",
        #         email="student@example.com",
        #         password="student123",
        #         role=UserRole.STUDENT,
        #         group="ИВБО-01-21"
        #     )
        #     create_user(db, student_user)
        #     print("✅ Студент создан (student@example.com / student123)")
        
        db.commit()
        print("🎉 База данных успешно инициализирована!")
        
    except Exception as e:
        print(f"❌ Ошибка: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_database()
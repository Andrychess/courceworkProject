#!/usr/bin/env python3
"""
Запуск сервера FastAPI.
Использование: python run.py
"""

import sys
import os
from pathlib import Path

# Добавляем путь к папке app для корректного импорта
sys.path.insert(0, str(Path(__file__).parent))

import uvicorn
from app.core.config import settings
from sqlalchemy import text

def main():
    """Запуск сервера FastAPI"""
    
    print("=" * 50)
    print("🚀 ЗАПУСК СЕРВЕРА ESSAY SCORING SYSTEM")
    print("=" * 50)
    
    print(f"📦 Версия приложения: {settings.VERSION}")
    print(f"🔧 Режим отладки: {'ВКЛ' if settings.DEBUG else 'ВЫКЛ'}")
    print(f"🌐 Хост: 0.0.0.0")
    print(f"🚪 Порт: 8000")
    print(f"🗄️  База данных: {settings.DB_NAME}@{settings.DB_HOST}:{settings.DB_PORT}")
    print("-" * 50)
    
    print("\n🔗 Доступные адреса после запуска:")
    print("  📄 API документация: http://localhost:8000/docs")
    print("  📖 ReDoc документация: http://localhost:8000/redoc")
    print("  🩺 Проверка здоровья: http://localhost:8000/api/health")
    print("  📊 Список таблиц: http://localhost:8000/api/tables")
    print("  🏠 Главная страница: http://localhost:8000")
    print("-" * 50)
    
    try:
        # Проверяем подключение к БД перед запуском
        from app.database import engine
        with engine.connect() as conn:
            # Используем text() для SQL запроса
            conn.execute(text("SELECT 1"))
        print("✅ Подключение к БД успешно")
    except Exception as e:
        print(f"❌ Ошибка подключения к БД: {e}")
        print("\n🔧 Возможные решения:")
        print("1. Проверьте, запущен ли PostgreSQL")
        print("2. Проверьте настройки в файле .env")
        print("3. Запустите команду: python check_connection.py")
        print("\n⚠️  Продолжить без проверки БД? (y/n): ", end="")
        response = input().lower()
        if response != 'y':
            return
    
    print("\n▶️  Запуск сервера... (Ctrl+C для остановки)")
    print("=" * 50)
    
    # Запускаем сервер
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
        log_level="info",
        access_log=True
    )

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n🛑 Сервер остановлен пользователем")
    except Exception as e:
        print(f"\n💥 Критическая ошибка: {e}")
        print("\n🔧 Устранение проблем:")
        print("1. Убедитесь, что порт 8000 не занят")
        print("2. Проверьте установленные зависимости: pip list")
        print("3. Проверьте структуру папок и файлов")
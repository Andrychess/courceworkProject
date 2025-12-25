# test_simple.py - ПРОСТОЙ ТЕСТ БЕЗ ОШИБОК
import requests
import json
import psycopg2
from app.core.config import settings

def print_color(text, color_code):
    """Цветной вывод"""
    print(f"\033[{color_code}m{text}\033[0m")

def test_simple():
    print_color("🎯 ПРОСТОЙ ТЕСТ СИСТЕМЫ", "1;36")
    print_color("=" * 80, "1;36")
    
    # 1. Проверка сервера
    print_color("\n1. ПРОВЕРКА СЕРВЕРА:", "1;33")
    
    try:
        response = requests.get("http://localhost:8000/", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print_color(f"✅ Сервер работает: {data.get('message', 'N/A')}", "32")
        else:
            print_color(f"❌ Ошибка сервера: {response.status_code}", "31")
    except Exception as e:
        print_color(f"❌ Сервер не отвечает: {e}", "31")
        return
    
    # 2. Проверка БД
    print_color("\n2. ПРОВЕРКА БАЗЫ ДАННЫХ:", "1;33")
    
    try:
        conn = psycopg2.connect(
            host=settings.DB_HOST,
            port=settings.DB_PORT,
            database=settings.DB_NAME,
            user=settings.DB_USER,
            password=settings.DB_PASSWORD
        )
        
        cursor = conn.cursor()
        
        # Получаем все таблицы
        cursor.execute("""
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
            ORDER BY table_name;
        """)
        
        tables = [row[0] for row in cursor.fetchall()]
        print_color(f"✅ Таблиц в БД: {len(tables)}", "32")
        print("📊 Список таблиц:")
        for table in tables:
            print(f"  - {table}")
        
        # Проверяем количество записей
        for table in ['"user"', 'essay', 'course']:
            cursor.execute(f'SELECT COUNT(*) FROM {table}')
            count = cursor.fetchone()[0]
            # Исправленная строка с кавычками:
            table_name = table.replace('"', '')  # Убираем кавычки для вывода
            print_color(f" 📊 {table_name}: {count} записей", "32")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print_color(f"❌ Ошибка БД: {e}", "31")
    
    # 3. Проверка API эндпоинтов
    print_color("\n3. ПРОВЕРКА API:", "1;33")
    
    endpoints = [
        ("/api/health", "GET", "Проверка здоровья"),
        ("/api/tables", "GET", "Список таблиц"),
        ("/api/test/users", "GET", "Тест пользователей"),
        ("/docs", "GET", "Swagger UI"),
    ]
    
    for endpoint, method, description in endpoints:
        try:
            url = f"http://localhost:8000{endpoint}"
            if method == "GET":
                response = requests.get(url, timeout=3)
            
            if response.status_code == 200:
                print_color(f"✅ {description}: {response.status_code}", "32")
            elif response.status_code == 500:
                print_color(f"❌ {description}: 500 (Внутренняя ошибка)", "31")
            else:
                print_color(f"⚠️ {description}: {response.status_code}", "33")
        except Exception as e:
            print_color(f"❌ {description}: {str(e)[:50]}", "31")
    
    # 4. Проверка аутентификации
    print_color("\n4. ТЕСТ АУТЕНТИФИКАЦИИ:", "1;33")
    
    # Сначала проверим пароли в БД
    try:
        conn = psycopg2.connect(
            host=settings.DB_HOST,
            port=settings.DB_PORT,
            database=settings.DB_NAME,
            user=settings.DB_USER,
            password=settings.DB_PASSWORD
        )
        
        cursor = conn.cursor()
        
        # Проверяем пароли для тестовых пользователей
        cursor.execute("""
            SELECT email_user, password_hash, 
                   CASE WHEN password_hash LIKE '$2b$%%' THEN 'bcrypt' 
                        WHEN password_hash IS NULL THEN 'null' 
                        ELSE 'plain' END as hash_type
            FROM "user" 
            WHERE email_user IN ('admin@university.ru', 'kozlova@edu.university.ru')
        """)
        
        print("🔑 Проверка паролей:")
        for email, pwd_hash, hash_type in cursor.fetchall():
            print(f"  📧 {email}: {hash_type} (длина: {len(pwd_hash) if pwd_hash else 0})")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print_color(f"❌ Ошибка проверки паролей: {e}", "31")
    
    print_color("\n" + "=" * 80, "1;36")
    print_color("🎉 ПРОСТОЙ ТЕСТ ЗАВЕРШЕН", "1;32")
    print_color("=" * 80, "1;36")
    
    print_color("\n📋 ДЛЯ ТЕСТИРОВАНИЯ:", "1;35")
    print_color("1. Откройте браузер: http://localhost:8000/docs", "35")
    print_color("2. Найдите эндпоинт /api/auth/login", "35")
    print_color("3. Введите данные:", "35")
    print_color("   - username: admin@university.ru", "35")
    print_color("   - password: admin123", "35")
    print_color("4. Нажмите 'Execute'", "35")

if __name__ == "__main__":
    test_simple()
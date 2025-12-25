# check_connection.py
import psycopg2
from app.core.config import settings

def test_connection():
    try:
        conn = psycopg2.connect(
            host=settings.DB_HOST,
            port=settings.DB_PORT,
            database=settings.DB_NAME,
            user=settings.DB_USER,
            password=settings.DB_PASSWORD
        )
        
        cursor = conn.cursor()
        
        # Проверяем, какие таблицы есть в БД
        cursor.execute("""
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name;
        """)
        
        tables = cursor.fetchall()
        print("✅ Подключение успешно!")
        print(f"📊 Таблицы в БД '{settings.DB_NAME}':")
        
        for table in tables:
            print(f"  - {table[0]}")
        
        # Проверяем количество записей в основных таблицах
        for table in ['users', 'courses', 'essays']:
            try:
                cursor.execute(f"SELECT COUNT(*) FROM {table};")
                count = cursor.fetchone()[0]
                print(f"  {table}: {count} записей")
            except:
                pass
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"❌ Ошибка подключения: {e}")
        print("\n🔧 Устранение проблем:")
        print("1. Проверьте, запущен ли PostgreSQL: `sudo systemctl status postgresql`")
        print("2. Проверьте параметры подключения в .env файле")
        print("3. Проверьте пароль пользователя БД")
        print("4. Убедитесь, что БД существует: `psql -U postgres -l`")

if __name__ == "__main__":
    test_connection()
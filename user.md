**АДМИНИСТРАТОР**
name="Администратор",
email="admin@example.com",
password="admin123",  # В продакшене сменить!
role=UserRole.ADMIN,
group="Администрация"

**ПРЕПОДАВАТЕЛЬ**
teacher_user = UserCreate(
name="Иванов Иван Иванович",
email="teacherTEST@example.com",
password="teacher123",
role=UserRole.TEACHER,
group="Кафедра информатики"
)

**СТУДЕНТ**
student_user = UserCreate(
name="Петров Петр Петрович",
email="student@example.com",
password="student123",
role=UserRole.STUDENT,
group="ИВБО-01-21"
)
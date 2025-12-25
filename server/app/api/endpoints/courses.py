# app/api/endpoints/courses.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app import models
from app.schemas import Course, CourseCreate, SimpleCourse  # Импортируем обе схемы
from app.database import get_db
from app.core.security import get_current_active_user, get_current_teacher

router = APIRouter(tags=["Курсы"])

# Вариант 1: Возвращаем данные в формате БД (рекомендуется)
@router.get("", response_model=List[Course])
async def get_courses(
    skip: int = 0,
    limit: int = 100,
    teacher_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Получить список курсов (с фильтром по преподавателю)"""
    print(f"✅ Courses для пользователя: {current_user.name_user}")
    
    # Базовый запрос
    query = db.query(models.Course)
    
    # Фильтрация по преподавателю, если указан teacher_id
    if teacher_id is not None:
        query = query.filter(models.Course.teacher_course == teacher_id)
    
    # Применяем пагинацию
    courses = query.offset(skip).limit(limit).all()
    
    print(f"📊 Найдено курсов: {len(courses)}")
    return courses

# Вариант 2: Для обратной совместимости (если фронт ожидает старые имена полей)
@router.get("/compat", response_model=List[SimpleCourse])
async def get_courses_compatible(
    skip: int = 0,
    limit: int = 100,
    teacher_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Получить список курсов (совместимый формат)"""
    query = db.query(models.Course)
    
    if teacher_id is not None:
        query = query.filter(models.Course.teacher_course == teacher_id)
    
    courses = query.offset(skip).limit(limit).all()
    return courses

@router.get("/{course_id}", response_model=Course)
async def get_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Получить курс по ID"""
    course = db.query(models.Course).filter(models.Course.id_course == course_id).first()
    if course is None:
        raise HTTPException(status_code=404, detail="Курс не найден")
    return course

@router.post("", response_model=Course)
async def create_course(
    course: CourseCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_teacher)
):
    """Создать новый курс (только для преподавателей)"""
    # Проверяем, что преподаватель создает курс для себя
    if course.teacher_course != current_user.id_user:
        raise HTTPException(
            status_code=403,
            detail="Можно создавать курсы только для себя"
        )
    
    # Создаем курс
    db_course = models.Course(
        code_course=course.code_course,
        name_course=course.name_course,
        description_course=course.description_course,
        status_course=course.status_course,
        teacher_course=course.teacher_course,
        created_at=datetime.utcnow()
    )
    db.add(db_course)
    db.commit()
    db.refresh(db_course)
    return db_course
# app/api/endpoints/assignments.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app import crud, schemas, models
from app.database import get_db
from app.core.security import get_current_active_user, get_current_teacher

router = APIRouter(tags=["Задания"])

@router.get("", response_model=List[schemas.Assignment])
async def get_assignments(
    course_id: int = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(get_current_active_user)
):
    """Получить список заданий"""
    if course_id:
        assignments = crud.get_assignments_by_course(db, course_id=course_id, skip=skip, limit=limit)
        # Преобразуем в объекты схемы
        return [schemas.Assignment(**assignment) for assignment in assignments]
    else:
        return []

@router.get("/{assignment_id}", response_model=schemas.Assignment)
async def get_assignment(
    assignment_id: int,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(get_current_active_user)
):
    """Получить задание по ID"""
    assignment = crud.get_assignment(db, assignment_id=assignment_id)
    if assignment is None:
        raise HTTPException(status_code=404, detail="Задание не найдено")
    return schemas.Assignment(**assignment)

@router.post("", response_model=schemas.Assignment)
async def create_assignment(
    assignment: schemas.AssignmentCreate,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(get_current_teacher)
):
    """Создать новое задание (только для преподавателей)"""
    
    # Проверка прав доступа
    course = db.query(models.Course)\
        .filter(models.Course.id_course == assignment.course_id)\
        .first()
    
    if not course or course.teacher_course != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Нет доступа к созданию заданий для этого курса"
        )
    
    # Создаем задание через CRUD
    db_assignment = crud.create_assignment(db, assignment)
    
    if not db_assignment:
        raise HTTPException(status_code=400, detail="Не удалось создать задание")
    
    return schemas.Assignment(**db_assignment)

# Тестовые endpoints
@router.get("/test")
async def test_assignments():
    return {"message": "Assignments endpoint works!", "path": "/api/assignments/test"}

@router.get("/test2/")
async def test_assignments2():
    return {"message": "Assignments endpoint with slash works!", "path": "/api/assignments/test2/"}
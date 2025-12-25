# app/api/endpoints/users.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app import crud, schemas
from app.database import get_db
from app.core.security import get_current_active_user, get_current_admin

router = APIRouter(tags=["Пользователи"])

@router.get("", response_model=List[schemas.User])
async def get_users(
    skip: int = 0,
    limit: int = 100,
    current_user: schemas.User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Получить список пользователей (только для админа)"""
    users = crud.get_users(db, skip=skip, limit=limit)
    return users

@router.get("/{user_id}", response_model=schemas.User)
async def get_user(
    user_id: int,
    current_user: schemas.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Получить пользователя по ID"""
    user = crud.get_user(db, user_id=user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    
    # Проверка прав доступа
    if current_user.role != schemas.UserRole.ADMIN and current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Недостаточно прав")
    
    return user

@router.get("/me", response_model=schemas.User)
async def get_current_user_info(
    current_user: schemas.User = Depends(get_current_active_user)
):
    """Получить информацию о текущем пользователе"""
    return current_user

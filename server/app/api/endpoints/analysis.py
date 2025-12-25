# app/api/endpoints/analysis.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import crud, schemas
from app.database import get_db
from app.core.security import get_current_active_user
from app.core.orchestrator import orchestrator

router = APIRouter(tags=["Анализ"])

@router.post("/analyze-text")
async def analyze_text(
    request: schemas.TextAnalysisRequest,
    current_user: schemas.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Анализ произвольного текста"""
    analysis_result = await orchestrator.analyze_text(
        text=request.text,
        course_topic=request.course_topic
    )
    
    return {
        "analysis": analysis_result,
        "requested_by": current_user.id
    }

@router.get("/stats/system")
async def get_system_stats(
    current_user: schemas.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Получить статистику системы"""
    stats = crud.get_system_stats(db)
    return stats

@router.get("/stats/user/{user_id}")
async def get_user_stats(
    user_id: int,
    current_user: schemas.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Получить статистику пользователя"""
    if current_user.role != schemas.UserRole.ADMIN and current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Недостаточно прав")
    
    stats = crud.get_user_stats(db, user_id=user_id)
    return stats

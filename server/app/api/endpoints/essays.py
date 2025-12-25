# app/api/endpoints/essays.py - ИСПРАВЛЕННАЯ ВЕРСИЯ
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import logging

from app import crud, models, schemas
from app.database import get_db
from app.core.security import get_current_active_user

router = APIRouter(tags=["Эссе"])
logger = logging.getLogger(__name__)

@router.get("/", response_model=List[schemas.Essay])
def read_essays(
    skip: int = 0,
    limit: int = 100,
    id_assignment: Optional[int] = None,
    id_user: Optional[int] = None,
    verification_status: Optional[str] = None,
    current_user: schemas.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Получить список эссе.
    Упрощенная версия без сложных JOIN'ов.
    """
    try:
        logger.info(f"📝 Запрос эссе от пользователя {current_user.id} ({current_user.role})")
        
        # Простой запрос без JOIN'ов
        query = db.query(models.Essay)
        
        # Применяем фильтры
        if id_assignment is not None:
            query = query.filter(models.Essay.id_assignment == id_assignment)
        
        if id_user is not None:
            query = query.filter(models.Essay.id_user == id_user)
        elif current_user.role == schemas.UserRole.STUDENT:
            # Студенты видят только свои эссе
            query = query.filter(models.Essay.id_user == current_user.id)
        
        if verification_status is not None:
            query = query.filter(models.Essay.verification_status == verification_status)
        
        # Выполняем запрос
        essays = query.order_by(models.Essay.dispatch_date.desc())\
                     .offset(skip).limit(limit).all()
        
        logger.info(f"✅ Найдено {len(essays)} эссе")
        
        # Преобразуем в словари
        result = []
        for essay in essays:
            essay_dict = {
                "id_essay": essay.id_essay,
                "id_assignment": essay.id_assignment,
                "id_user": essay.id_user,
                "title_essay": essay.title_essay,
                "content_essay": essay.content_essay,
                "file_path": essay.file_path,
                "dispatch_date": essay.dispatch_date.isoformat() if essay.dispatch_date else None,
                "word_count": essay.word_count,
                "verification_status": essay.verification_status,
                "created_at": essay.created_at.isoformat() if essay.created_at else None,
                # Для фронтенда
                "id": essay.id_essay,
                "assignment_id": essay.id_assignment,
                "author_id": essay.id_user,
                "title": essay.title_essay,
                "content": essay.content_essay,
                "submitted_at": essay.dispatch_date.isoformat() if essay.dispatch_date else None,
                "status": essay.verification_status
            }
            
            # Опционально: добавляем информацию о задании
            if essay.id_assignment:
                try:
                    assignment = db.query(models.Assignment)\
                        .filter(models.Assignment.id_assignment == essay.id_assignment)\
                        .first()
                    if assignment:
                        essay_dict["assignment"] = {
                            "name": assignment.name_assignment,
                            "max_score": float(assignment.max_score) if assignment.max_score else 100
                        }
                except Exception as e:
                    logger.warning(f"Не удалось загрузить задание: {e}")
            
            # Опционально: добавляем информацию о пользователе
            if essay.id_user:
                try:
                    user = db.query(models.User)\
                        .filter(models.User.id_user == essay.id_user)\
                        .first()
                    if user:
                        essay_dict["author"] = {
                            "name": user.name_user,
                            "email": user.email_user
                        }
                except Exception as e:
                    logger.warning(f"Не удалось загрузить пользователя: {e}")
            
            # Опционально: последняя ревизия
            try:
                revision = db.query(models.Revision)\
                    .filter(models.Revision.id_essay == essay.id_essay)\
                    .order_by(models.Revision.revision_date.desc())\
                    .first()
                if revision:
                    essay_dict["latest_revision"] = {
                        "id_revision": revision.id_revision,
                        "point_ai": float(revision.point_ai) if revision.point_ai else None,
                        "point_teacher": float(revision.point_teacher) if revision.point_teacher else None,
                        "feedback_text": revision.feedback_text,
                        "revision_date": revision.revision_date.isoformat() if revision.revision_date else None,
                        "status_revision": revision.status_revision
                    }
            except Exception as e:
                logger.warning(f"Не удалось загрузить ревизию: {e}")
            
            result.append(essay_dict)
        
        return result
        
    except Exception as e:
        logger.error(f"❌ Ошибка при получении эссе: {e}", exc_info=True)
        raise HTTPException(
            status_code=500, 
            detail=f"Ошибка сервера: {str(e)}"
        )
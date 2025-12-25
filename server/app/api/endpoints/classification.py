# app/api/endpoints/classification.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any

from app import schemas
from app.database import get_db
from app.core.security import get_current_active_user, get_current_admin
from app.core.orchestrator import orchestrator

router = APIRouter(tags=["Классификация"])


@router.post("/decision-tree/classify")
async def classify_with_decision_tree(
    request: schemas.TextAnalysisRequest,
    current_user: schemas.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Классификация текста с использованием дерева решений
    """
    try:
        # Получаем классификатор
        classifier = orchestrator.decision_tree_classifier
        
        if not classifier.is_trained:
            raise HTTPException(
                status_code=503,
                detail="Классификатор не обучен. Попробуйте позже."
            )
        
        # Классифицируем текст
        result = classifier.predict(request.text)
        
        # Преобразуем numpy типы в Python типы
        processed_result = {
            "predicted_problem": str(result.get("predicted_problem", "")),
            "problem_type": str(result.get("problem_type", "")),
            "severity": str(result.get("severity", "")),
            "confidence": float(result.get("confidence", 0.0)),
            "probabilities": {str(k): float(v) for k, v in result.get("probabilities", {}).items()},
            "feature_importance": {str(k): float(v) for k, v in result.get("feature_importance", {}).items()},
            "top_features": [[str(feat), float(imp)] for feat, imp in result.get("top_features", [])],
        }
        
        # Получаем структуру дерева
        tree_structure = classifier.get_tree_structure()
        
        return {
            "classification": processed_result,
            "tree_structure": tree_structure[:1000] + "..." if len(tree_structure) > 1000 else tree_structure,
            "feature_count": int(len(classifier.feature_names)) if hasattr(classifier, 'feature_names') else 0,
            "class_count": int(len(classifier.class_names)) if hasattr(classifier, 'class_names') else 0,
            "requested_by": int(current_user.id)
        }
        
    except Exception as e:
        logger.error(f"Ошибка классификации: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Ошибка классификации: {str(e)}"
        )


@router.get("/decision-tree/info")
async def get_decision_tree_info(
    current_user: schemas.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
    ):
    """
    Получить информацию о дереве решений
    """
    classifier = orchestrator.decision_tree_classifier
    
    # Преобразуем numpy типы в Python типы
    info = {
        "is_trained": bool(classifier.is_trained),
        "feature_names": list(classifier.feature_names) if hasattr(classifier, 'feature_names') else [],
        "class_names": list(classifier.class_names) if hasattr(classifier, 'class_names') else [],
        "feature_count": int(len(classifier.feature_names)) if hasattr(classifier, 'feature_names') else 0,
        "class_count": int(len(classifier.class_names)) if hasattr(classifier, 'class_names') else 0,
    }
    
    # Добавляем информацию о дереве, если оно обучено
    if classifier.is_trained and hasattr(classifier, 'classifier'):
        try:
            info.update({
                "max_depth": int(classifier.classifier.max_depth) if hasattr(classifier.classifier, 'max_depth') else None,
                "tree_depth": int(classifier.classifier.get_depth()) if callable(getattr(classifier.classifier, 'get_depth', None)) else None,
                "leaf_count": int(classifier.classifier.get_n_leaves()) if callable(getattr(classifier.classifier, 'get_n_leaves', None)) else None,
            })
        except Exception as e:
            logger.error(f"Ошибка получения информации о дереве: {e}")
    
    return info


@router.post("/decision-tree/retrain")
async def retrain_decision_tree(
    current_user: schemas.User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """
    Переобучить дерево решений (только для администраторов)
    """
    try:
        # Проверяем, есть ли необходимые импорты
        from app.core.classifiers.training_data import TrainingDataGenerator
        
        # Генерируем новые тренировочные данные
        texts, labels = TrainingDataGenerator.generate_synthetic_data(300)
        
        # Переобучаем классификатор
        orchestrator.decision_tree_classifier.train(texts, labels)
        
        return {
            "message": "Дерево решений успешно переобучено",
            "training_samples": len(texts),
            "classes": orchestrator.decision_tree_classifier.class_names,
            "feature_count": len(orchestrator.decision_tree_classifier.feature_names)
        }
        
    except ImportError as e:
        raise HTTPException(
            status_code=500,
            detail=f"Не удалось импортировать TrainingDataGenerator: {e}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Ошибка переобучения: {str(e)}"
        )
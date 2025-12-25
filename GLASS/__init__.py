# app/api/endpoints/__init__.py
from .auth import router as auth_router
from .users import router as users_router
from .courses import router as courses_router
from .assignments import router as assignments_router
from .essays import router as essays_router
from .analysis import router as analysis_router
from .classification import router as classification_router  # ← ДОЛЖЕН БЫТЬ

__all__ = [
    "auth",
    "users",
    "courses",
    "assignments",
    "essays",
    "analysis",
    "classification"
]

# Для удобства импорта
auth = auth_router
users = users_router
courses = courses_router
assignments = assignments_router
essays = essays_router
analysis = analysis_router
classification = classification_router
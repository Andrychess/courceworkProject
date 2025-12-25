# app/crud.py
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import Optional, List, Dict, Any
import logging

from app import models, schemas
from app.core.security import get_password_hash, verify_password

logger = logging.getLogger(__name__)

# ========== USER CRUD ==========
def get_user(db: Session, user_id: int):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if user:
        return {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "group": user.group,
            "is_active": user.is_active,
            "created_at": user.created_at,
            "last_login": user.last_login
        }
    return None

def get_user_by_email(db: Session, email: str):
    user = db.query(models.User).filter(models.User.email == email).first()
    if user:
        return {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "group": user.group,
            "is_active": user.is_active,
            "password_hash": user.password_hash,
            "created_at": user.created_at,
            "last_login": user.last_login
        }
    return None

def get_users(db: Session, skip: int = 0, limit: int = 100):
    users = db.query(models.User).offset(skip).limit(limit).all()
    result = []
    for user in users:
        result.append({
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "group": user.group,
            "is_active": user.is_active,
            "created_at": user.created_at,
            "last_login": user.last_login
        })
    return result

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = get_password_hash(user.password)
    db_user = models.User(
        name=user.name,
        email=user.email,
        role=user.role,
        group=user.group,
        password_hash=hashed_password,
        is_active=True
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    return {
        "id": db_user.id,
        "name": db_user.name,
        "email": db_user.email,
        "role": db_user.role,
        "group": db_user.group,
        "is_active": db_user.is_active,
        "created_at": db_user.created_at
    }

def authenticate_user(db: Session, email: str, password: str):
    user = get_user_by_email(db, email)
    if not user:
        return None
    if not verify_password(password, user["password_hash"]):
        return None
    return user

# ========== COURSE CRUD ==========
def get_course(db: Session, course_id: int):
    course = db.query(models.Course).filter(models.Course.id_course == course_id).first()
    if course:
        return {
            "id": course.id_course,
            "code": course.code_course,
            "name": course.name_course,
            "description": course.description_course,
            "status": course.status_course,
            "teacher_id": course.teacher_course,
            "created_at": course.created_at
        }
    return None

def get_courses(db: Session, skip: int = 0, limit: int = 100):
    courses = db.query(models.Course).offset(skip).limit(limit).all()
    result = []
    for course in courses:
        result.append({
            "id": course.id_course,
            "code": course.code_course,
            "name": course.name_course,
            "description": course.description_course,
            "status": course.status_course,
            "teacher_id": course.teacher_course,
            "created_at": course.created_at
        })
    return result

def create_course(db: Session, course: schemas.CourseCreate):
    db_course = models.Course(
        code_course=course.code,
        name_course=course.name,
        description_course=course.description,
        status_course=course.status,
        teacher_course=course.teacher_id
    )
    db.add(db_course)
    db.commit()
    db.refresh(db_course)
    
    return {
        "id": db_course.id_course,
        "code": db_course.code_course,
        "name": db_course.name_course,
        "description": db_course.description_course,
        "status": db_course.status_course,
        "teacher_id": db_course.teacher_course,
        "created_at": db_course.created_at
    }

# ========== ASSIGNMENT CRUD ==========
def get_assignment(db: Session, assignment_id: int):
    assignment = db.query(models.Assignment).filter(models.Assignment.id == assignment_id).first()
    if assignment:
        return {
            "id": assignment.id,
            "course_id": assignment.id_course,
            "name": assignment.name,
            "description": assignment.description,
            "max_score": float(assignment.max_score) if assignment.max_score else None,
            "deadline": assignment.deadline_date,
            "created_at": assignment.created_at
        }
    return None

def get_assignments_by_course(db: Session, course_id: int, skip: int = 0, limit: int = 100):
    assignments = db.query(models.Assignment)\
        .filter(models.Assignment.id_course == course_id)\
        .offset(skip).limit(limit).all()
    
    result = []
    for assignment in assignments:
        result.append({
            "id": assignment.id,
            "course_id": assignment.id_course,
            "name": assignment.name,
            "description": assignment.description,
            "max_score": float(assignment.max_score) if assignment.max_score else None,
            "deadline": assignment.deadline_date,
            "created_at": assignment.created_at
        })
    
    return result

def create_assignment(db: Session, assignment: schemas.AssignmentCreate):
    db_assignment = models.Assignment(
        id_course=assignment.course_id,
        name=assignment.name,
        description=assignment.description,
        max_score=assignment.max_score,
        deadline_date=assignment.deadline
    )
    
    db.add(db_assignment)
    db.commit()
    db.refresh(db_assignment)
    
    return {
        "id": db_assignment.id,
        "course_id": db_assignment.id_course,
        "name": db_assignment.name,
        "description": db_assignment.description,
        "max_score": float(db_assignment.max_score) if db_assignment.max_score else None,
        "deadline": db_assignment.deadline_date,
        "created_at": db_assignment.created_at
    }

# ========== ESSAY CRUD ==========
def get_essay(db: Session, essay_id: int):
    essay = db.query(models.Essay).filter(models.Essay.id == essay_id).first()
    if essay:
        return {
            "id": essay.id,
            "assignment_id": essay.id_assignment,
            "user_id": essay.id_user,
            "title": essay.title,
            "content": essay.content,
            "file_path": essay.file_path,
            "word_count": essay.word_count,
            "verification_status": essay.verification_status,
            "dispatch_date": essay.dispatch_date,
            "created_at": essay.created_at
        }
    return None

def get_essays(db: Session, skip: int = 0, limit: int = 100, 
               assignment_id: Optional[int] = None, 
               author_id: Optional[int] = None,
               status: Optional[str] = None):
    
    query = db.query(models.Essay)
    
    if assignment_id:
        query = query.filter(models.Essay.id_assignment == assignment_id)
    if author_id:
        query = query.filter(models.Essay.id_user == author_id)
    if status:
        query = query.filter(models.Essay.verification_status == status)
    
    essays = query.order_by(desc(models.Essay.dispatch_date)).offset(skip).limit(limit).all()
    
    result = []
    for essay in essays:
        result.append({
            "id": essay.id,
            "assignment_id": essay.id_assignment,
            "user_id": essay.id_user,
            "title": essay.title,
            "content": essay.content,
            "file_path": essay.file_path,
            "word_count": essay.word_count,
            "verification_status": essay.verification_status,
            "dispatch_date": essay.dispatch_date,
            "created_at": essay.created_at
        })
    
    return result

def create_essay(db: Session, essay: schemas.EssayCreate):
    word_count = len(essay.content.split())
    
    db_essay = models.Essay(
        id_assignment=essay.assignment_id,
        id_user=essay.author_id,
        title=essay.title,
        content=essay.content,
        file_path=essay.file_path,
        word_count=word_count,
        verification_status="pending"
    )
    
    db.add(db_essay)
    db.commit()
    db.refresh(db_essay)
    
    # Создаем ревизию
    create_revision(db, {"essay_id": db_essay.id})
    
    return {
        "id": db_essay.id,
        "assignment_id": db_essay.id_assignment,
        "user_id": db_essay.id_user,
        "title": db_essay.title,
        "content": db_essay.content,
        "file_path": db_essay.file_path,
        "word_count": db_essay.word_count,
        "verification_status": db_essay.verification_status,
        "dispatch_date": db_essay.dispatch_date,
        "created_at": db_essay.created_at
    }

# ========== REVISION CRUD ==========
def get_revision(db: Session, revision_id: int):
    revision = db.query(models.Revision).filter(models.Revision.id == revision_id).first()
    if revision:
        return {
            "id": revision.id,
            "essay_id": revision.id_essay,
            "point_ai": float(revision.point_ai) if revision.point_ai else None,
            "point_teacher": float(revision.point_teacher) if revision.point_teacher else None,
            "feedback_text": revision.feedback_text,
            "revision_date": revision.revision_date,
            "status_revision": revision.status_revision,
            "reviewed_by": revision.reviewed_by,
            "created_at": revision.created_at
        }
    return None

def get_revisions_by_essay(db: Session, essay_id: int, skip: int = 0, limit: int = 100):
    revisions = db.query(models.Revision)\
        .filter(models.Revision.id_essay == essay_id)\
        .order_by(desc(models.Revision.revision_date))\
        .offset(skip).limit(limit).all()
    
    result = []
    for revision in revisions:
        result.append({
            "id": revision.id,
            "essay_id": revision.id_essay,
            "point_ai": float(revision.point_ai) if revision.point_ai else None,
            "point_teacher": float(revision.point_teacher) if revision.point_teacher else None,
            "feedback_text": revision.feedback_text,
            "revision_date": revision.revision_date,
            "status_revision": revision.status_revision,
            "reviewed_by": revision.reviewed_by,
            "created_at": revision.created_at
        })
    
    return result

def create_revision(db: Session, revision_data: Dict[str, Any]):
    db_revision = models.Revision(
        id_essay=revision_data.get("essay_id"),
        point_ai=revision_data.get("ai_score"),
        point_teacher=revision_data.get("teacher_score"),
        feedback_text=revision_data.get("feedback_text"),
        status_revision=revision_data.get("status", "unverified"),
        reviewed_by=revision_data.get("reviewed_by")
    )
    
    db.add(db_revision)
    db.commit()
    db.refresh(db_revision)
    
    return {
        "id": db_revision.id,
        "essay_id": db_revision.id_essay,
        "point_ai": float(db_revision.point_ai) if db_revision.point_ai else None,
        "point_teacher": float(db_revision.point_teacher) if db_revision.point_teacher else None,
        "feedback_text": db_revision.feedback_text,
        "revision_date": db_revision.revision_date,
        "status_revision": db_revision.status_revision,
        "reviewed_by": db_revision.reviewed_by,
        "created_at": db_revision.created_at
    }

# ========== STATISTICS ==========
def get_system_stats(db: Session):
    total_users = db.query(func.count(models.User.id)).scalar()
    total_courses = db.query(func.count(models.Course.id_course)).scalar()
    total_essays = db.query(func.count(models.Essay.id)).scalar()
    
    essays_by_status = {}
    statuses = ["pending", "checked_by_ai", "checked_by_teacher", "completed"]
    for status in statuses:
        count = db.query(func.count(models.Essay.id))\
            .filter(models.Essay.verification_status == status)\
            .scalar()
        essays_by_status[status] = count
    
    avg_ai_score = db.query(func.avg(models.Revision.point_ai))\
        .filter(models.Revision.point_ai.isnot(None))\
        .scalar()
    
    avg_teacher_score = db.query(func.avg(models.Revision.point_teacher))\
        .filter(models.Revision.point_teacher.isnot(None))\
        .scalar()
    
    return {
        "total_users": total_users,
        "total_courses": total_courses,
        "total_essays": total_essays,
        "essays_by_status": essays_by_status,
        "avg_ai_score": float(avg_ai_score) if avg_ai_score else None,
        "avg_teacher_score": float(avg_teacher_score) if avg_teacher_score else None
    }

# ========== OTHER FUNCTIONS ==========
def get_course_materials(db: Session, course_id: int, skip: int = 0, limit: int = 100):
    materials = db.query(models.CourseMaterial)\
        .filter(models.CourseMaterial.id_course == course_id)\
        .offset(skip).limit(limit).all()
    
    result = []
    for material in materials:
        result.append({
            "id": material.id,
            "course_id": material.id_course,
            "material_type": material.material_type,
            "title": material.title,
            "content_text": material.content_text,
            "keywords": material.keywords,
            "file_path": material.file_path,
            "created_at": material.created_at
        })
    
    return result

def create_course_material(db: Session, material_data: Dict[str, Any]):
    db_material = models.CourseMaterial(
        id_course=material_data.get("course_id"),
        material_type=material_data.get("material_type"),
        title=material_data.get("title"),
        content_text=material_data.get("content"),
        keywords=material_data.get("keywords"),
        file_path=material_data.get("file_path")
    )
    
    db.add(db_material)
    db.commit()
    db.refresh(db_material)
    
    return {
        "id": db_material.id,
        "course_id": db_material.id_course,
        "material_type": db_material.material_type,
        "title": db_material.title,
        "content_text": db_material.content_text,
        "keywords": db_material.keywords,
        "file_path": db_material.file_path,
        "created_at": db_material.created_at
    }

def get_rubric_criteria(db: Session, course_id: int):
    criteria_list = db.query(models.RubricCriteria)\
        .filter(models.RubricCriteria.id_course == course_id)\
        .filter(models.RubricCriteria.is_active == True)\
        .all()
    
    result = []
    for criteria in criteria_list:
        result.append({
            "id": criteria.id,
            "course_id": criteria.id_course,
            "criteria_name": criteria.criteria_name,
            "criteria_description": criteria.criteria_description,
            "max_score": float(criteria.max_score) if criteria.max_score else None,
            "weight": float(criteria.weight) if criteria.weight else None,
            "is_active": criteria.is_active,
            "created_at": criteria.created_at
        })
    
    return result
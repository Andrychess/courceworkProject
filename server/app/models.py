# app/models.py - ИСПРАВЛЕННАЯ ВЕРСИЯ ПОД РЕАЛЬНУЮ БД
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Float, ForeignKey, JSON, Numeric
from sqlalchemy.sql import func
from enum import Enum as PyEnum
from app.database import Base
from datetime import datetime


class UserRole(PyEnum):
    STUDENT = "student"
    TEACHER = "teacher"
    ADMIN = "admin"

# Модель User - ВАЖНО: таблица в нижнем регистре с кавычками
class User(Base):
    __tablename__ = "user"  # ← КАВЫЧКИ ВАЖНЫ!
    
    id = Column('id_user', Integer, primary_key=True)
    name = Column('name_user', String(100))
    role = Column('role_user', String(20))
    email = Column('email_user', String(100))
    group = Column('group_user', String(50), nullable=True)
    password_hash = Column('password_hash', String(255), nullable=True)
    created_at = Column('created_at', DateTime(timezone=True), server_default=func.now())
    last_login = Column('last_login', DateTime(timezone=True), nullable=True)
    is_active = Column('is_active', Boolean, default=True)
    
    def __repr__(self):
        return f"<User(id={self.id}, name={self.name}, email={self.email})>"

# Модель Course
class Course(Base):
    __tablename__ = "course"
    
    id_course = Column(Integer, primary_key=True, index=True)
    teacher_course = Column(Integer, ForeignKey("user.id_user"))
    code_course = Column(String(50), nullable=False)  
    name_course = Column(String(200), nullable=False)  
    description_course = Column(String(2000))
    status_course = Column(String(20), default="active")
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # # relationships
    # teacher = relationship("User", back_populates="courses")

# Модель Assignment - ИСПРАВЛЕНО: numeric вместо float
class Assignment(Base):
    __tablename__ = "assignment"
    
    id = Column('id_assignment', Integer, primary_key=True)
    id_course = Column('id_course', Integer)
    name = Column('name_assignment', String(200))
    description = Column('description_assignment', Text, nullable=True)
    max_score = Column('max_score', Numeric(precision=10, scale=2), default=100.00) 
    deadline_date = Column('deadline_date', DateTime(timezone=True), nullable=True)
    created_at = Column('created_at', DateTime(timezone=True), server_default=func.now())

# Модель Essay 
class Essay(Base):
    __tablename__ = "essay"
    
    id = Column('id_essay', Integer, primary_key=True)
    id_assignment = Column('id_assignment', Integer)
    id_user = Column('id_user', Integer)
    title = Column('title_essay', String(200))
    content = Column('content_essay', Text)
    file_path = Column('file_path', String(500), nullable=True)
    dispatch_date = Column('dispatch_date', DateTime(timezone=True), server_default=func.now())
    word_count = Column('word_count', Integer, default=0)  # ← правильно!
    verification_status = Column('verification_status', String(20), default='pending')
    created_at = Column('created_at', DateTime(timezone=True), server_default=func.now())

# Модель Revision 
class Revision(Base):
    __tablename__ = "revision"
    
    id = Column('id_revision', Integer, primary_key=True)
    id_essay = Column('id_essay', Integer)
    point_ai = Column('point_ai', Numeric(precision=5, scale=2), nullable=True) 
    point_teacher = Column('point_teacher', Numeric(precision=5, scale=2), nullable=True)  
    feedback_text = Column('feedback_text', Text, nullable=True)
    revision_date = Column('revision_date', DateTime(timezone=True), server_default=func.now())
    status_revision = Column('status_revision', String(20), default='unverified')
    created_at = Column('created_at', DateTime(timezone=True), server_default=func.now())

# Модель ModuleAnalysis - ИСПРАВЛЕНО: numeric вместо float
class ModuleAnalysis(Base):
    __tablename__ = "moduleanalysis"
    
    id = Column('id_moduleanalysis', Integer, primary_key=True)
    id_revision = Column('id_revision', Integer)
    module_type = Column('module_type', String(20))
    module_score = Column('module_score', Numeric(precision=5, scale=2))  
    issues_count = Column('issues_count', Integer, default=0)
    analysis_details = Column('analysis_details', JSON)
    created_at = Column('created_at', DateTime(timezone=True), server_default=func.now())

# Модель EssayIssue
class EssayIssue(Base):
    __tablename__ = "essayissue"
    
    id = Column('id_issue', Integer, primary_key=True)
    id_essay = Column('id_essay', Integer)
    id_moduleanalysis = Column('id_moduleanalysis', Integer)
    module_type = Column('module_type', String(20))
    issue_type = Column('issue_type', String(100))
    issue_message = Column('issue_message', Text)
    position_start = Column('position_start', Integer, nullable=True)
    position_end = Column('position_end', Integer, nullable=True)
    severity = Column('severity', String(20))
    suggestion = Column('suggestion', Text, nullable=True)
    example_text = Column('example_text', Text, nullable=True)
    created_at = Column('created_at', DateTime(timezone=True), server_default=func.now())

# Модель CourseMaterial
class CourseMaterial(Base):
    __tablename__ = "coursematerial"
    
    id = Column('id_material', Integer, primary_key=True)
    id_course = Column('id_course', Integer)
    material_type = Column('material_type', String(50))
    title = Column('title_material', String(200))
    content_text = Column('content_text', Text, nullable=True)
    keywords = Column('keywords', JSON, nullable=True)
    file_path = Column('file_path', String(500), nullable=True)
    created_at = Column('created_at', DateTime(timezone=True), server_default=func.now())

# Модель RubricCriteria - ИСПРАВЛЕНО: numeric вместо float
class RubricCriteria(Base):
    __tablename__ = "rubriccriteria"
    
    id = Column('id_criteria', Integer, primary_key=True)
    id_course = Column('id_course', Integer)
    criteria_name = Column('criteria_name', String(100))
    criteria_description = Column('criteria_description', Text, nullable=True)
    max_score = Column('max_score', Numeric(precision=5, scale=2), default=10.00)  
    weight = Column('weight', Numeric(precision=3, scale=2), default=1.00)  
    is_active = Column('is_active', Boolean, default=True)
    created_at = Column('created_at', DateTime(timezone=True), server_default=func.now())

# Модель SystemSettings
class SystemSettings(Base):
    __tablename__ = "systemsettings"
    
    id = Column('id_setting', Integer, primary_key=True)
    setting_key = Column('setting_key', String(100), unique=True)
    setting_value = Column('setting_value', Text, nullable=True)
    setting_type = Column('setting_type', String(50), default='string')
    description = Column('description', Text, nullable=True)
    updated_at = Column('updated_at', DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

print("✅ Модели обновлены под реальную структуру БД")
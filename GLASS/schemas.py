from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List, Dict, Any, Tuple
from datetime import datetime
from enum import Enum
from decimal import Decimal

# Enums для схем
class UserRole(str, Enum):
    STUDENT = "student"
    TEACHER = "teacher"
    ADMIN = "admin"

class VerificationStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    CHECKED_BY_AI = "checked_by_ai"
    CHECKED_BY_TEACHER = "checked_by_teacher"
    COMPLETED = "completed"

class ModuleType(str, Enum):
    GRAMMAR = "grammar"
    STRUCTURE = "structure"
    STYLE = "style"
    RELEVANCE = "relevance"

class IssueSeverity(str, Enum):
    INFO = "info"
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"

# Базовые схемы
class BaseSchema(BaseModel):
    class Config:
        from_attributes = True
        json_encoders = {
            Decimal: lambda v: float(v) if v is not None else None
        }

# User схемы
class UserBase(BaseSchema):  # Используем BaseSchema вместо CustomBaseSchema
    name: str = Field(..., max_length=100)
    email: EmailStr
    role: UserRole = UserRole.STUDENT
    group: Optional[str] = Field(None, max_length=50)

class UserCreate(UserBase):
    password: str = Field(..., min_length=6)

class UserUpdate(BaseSchema):
    name: Optional[str] = Field(None, max_length=100)
    email: Optional[EmailStr] = None
    group: Optional[str] = Field(None, max_length=50)
    is_active: Optional[bool] = None

class User(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    last_login: Optional[datetime]
    
    class Config:
        from_attributes = True

class UserLogin(BaseSchema):
    email: EmailStr
    password: str

class Token(BaseSchema):
    access_token: str
    token_type: str
    user: User

# Course схемы
class CourseBase(BaseSchema):
    code: str = Field(..., max_length=50)
    name: str = Field(..., max_length=200)
    description: Optional[str] = None
    status: str = "active"

class CourseCreate(CourseBase):
    teacher_id: int

class CourseUpdate(BaseSchema):
    name: Optional[str] = Field(None, max_length=200)
    description: Optional[str] = None
    status: Optional[str] = None

class Course(CourseBase):
    id: int
    teacher_id: int
    created_at: datetime
    teacher: Optional[User] = None
    
    class Config:
        from_attributes = True

# Assignment схемы
class AssignmentBase(BaseSchema):
    name: str = Field(..., max_length=200)
    description: Optional[str] = None
    max_score: float = Field(100.0, ge=0, le=100)
    deadline: Optional[datetime] = None

class AssignmentCreate(AssignmentBase):
    course_id: int

class AssignmentUpdate(BaseSchema):
    name: Optional[str] = Field(None, max_length=200)
    description: Optional[str] = None
    max_score: Optional[float] = Field(None, ge=0, le=100)
    deadline: Optional[datetime] = None

class Assignment(AssignmentBase):
    id: int
    course_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Essay схемы
class EssayBase(BaseSchema):
    title: str = Field("Без названия", max_length=200)
    content: str
    file_path: Optional[str] = None

class EssayCreate(EssayBase):
    assignment_id: int
    author_id: int

class EssayUpdate(BaseSchema):
    title: Optional[str] = Field(None, max_length=200)
    content: Optional[str] = None
    status: Optional[VerificationStatus] = None

class Essay(EssayBase):
    id: int
    assignment_id: int
    author_id: int
    word_count: int
    status: VerificationStatus
    submitted_at: datetime
    created_at: datetime
    assignment: Optional[Assignment] = None
    author: Optional[User] = None
    
    class Config:
        from_attributes = True

# Revision схемы
class RevisionBase(BaseSchema):
    ai_score: Optional[float] = Field(None, ge=0, le=100)
    teacher_score: Optional[float] = Field(None, ge=0, le=100)
    feedback_text: Optional[str] = None
    status: str = "unverified"

class RevisionCreate(RevisionBase):
    essay_id: int
    reviewed_by: Optional[int] = None

class RevisionUpdate(BaseSchema):
    ai_score: Optional[float] = Field(None, ge=0, le=100)
    teacher_score: Optional[float] = Field(None, ge=0, le=100)
    feedback_text: Optional[str] = None
    status: Optional[str] = None

class Revision(RevisionBase):
    id: int
    essay_id: int
    reviewed_by: Optional[int]
    reviewed_at: datetime
    created_at: datetime
    essay: Optional[Essay] = None
    reviewer: Optional[User] = None
    
    class Config:
        from_attributes = True

# ModuleAnalysis схемы
class ModuleAnalysisBase(BaseSchema):
    module_type: ModuleType
    module_score: float = Field(..., ge=0, le=100)
    issues_count: int = 0
    analysis_details: Optional[Dict[str, Any]] = None

class ModuleAnalysisCreate(ModuleAnalysisBase):
    revision_id: int

class ModuleAnalysis(ModuleAnalysisBase):
    id: int
    revision_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# EssayIssue схемы
class EssayIssueBase(BaseSchema):
    module_type: ModuleType
    issue_type: str = Field(..., max_length=100)
    issue_message: str
    position_start: Optional[int] = None
    position_end: Optional[int] = None
    severity: IssueSeverity = IssueSeverity.MEDIUM
    suggestion: Optional[str] = None
    example_text: Optional[str] = None

class EssayIssueCreate(EssayIssueBase):
    essay_id: int
    module_analysis_id: int

class EssayIssue(EssayIssueBase):
    id: int
    essay_id: int
    module_analysis_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# CourseMaterial схемы
class CourseMaterialBase(BaseSchema):
    material_type: str = Field(..., max_length=50)
    title: str = Field(..., max_length=200)
    content: str
    keywords: Optional[List[str]] = None
    file_path: Optional[str] = None

class CourseMaterialCreate(CourseMaterialBase):
    course_id: int

class CourseMaterial(CourseMaterialBase):
    id: int
    course_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# RubricCriteria схемы
class RubricCriteriaBase(BaseSchema):
    criteria_name: str = Field(..., max_length=100)
    criteria_description: Optional[str] = None
    max_score: float = Field(10.0, ge=0)
    weight: float = Field(1.0, ge=0, le=1)
    is_active: bool = True

class RubricCriteriaCreate(RubricCriteriaBase):
    course_id: int

class RubricCriteria(RubricCriteriaBase):
    id: int
    course_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# SystemSettings схемы
class SystemSettingsBase(BaseSchema):
    setting_key: str = Field(..., max_length=100)
    setting_value: Optional[str] = None
    setting_type: str = "string"
    description: Optional[str] = None

class SystemSettingsCreate(SystemSettingsBase):
    pass

class SystemSettings(SystemSettingsBase):
    id: int
    updated_at: datetime
    
    class Config:
        from_attributes = True

# Анализ текста
class TextAnalysisRequest(BaseSchema):
    text: str
    course_topic: Optional[str] = None
    modules: Optional[List[ModuleType]] = None

class AnalysisResult(BaseSchema):
    overall_score: float
    modules: Dict[str, Dict[str, Any]]
    issues_count: int
    detailed_issues: List[Dict[str, Any]]
    recommendations: List[str]

# Статистика
class StatsResponse(BaseSchema):
    total_users: int
    total_courses: int
    total_essays: int
    essays_by_status: Dict[str, int]
    avg_ai_score: Optional[float]
    avg_teacher_score: Optional[float]

class CustomBaseSchema(BaseModel):
    class Config:
        from_attributes = True
        # Конвертер для SQLAlchemy Numeric -> Python float
        json_encoders = {
            Decimal: lambda v: float(v) if v is not None else None
        }

class DecisionTreeClassificationRequest(BaseSchema):
    """Запрос для классификации деревом решений"""
    text: str
    include_tree_structure: bool = False

class DecisionTreeClassificationResult(BaseSchema):
    """Результат классификации деревом решений"""
    predicted_problem: str
    problem_type: str
    severity: str
    confidence: float
    probabilities: Dict[str, float]
    feature_importance: Dict[str, float]
    top_features: List[Tuple[str, float]]

class DecisionTreeInfo(BaseSchema):
    """Информация о дереве решений"""
    is_trained: bool
    feature_names: List[str]
    class_names: List[str]
    feature_count: int
    class_count: int
    max_depth: Optional[int] = None
    tree_depth: Optional[int] = None
    leaf_count: Optional[int] = None
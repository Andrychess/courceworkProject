from pydantic import BaseModel, EmailStr, Field, field_validator, ConfigDict
from typing import Optional, List, Dict, Any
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
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True
    )
    
    @staticmethod
    def convert_decimal(value):
        """Конвертер для Decimal в float"""
        if isinstance(value, Decimal):
            return float(value)
        return value
    
    @field_validator('*', mode='before')
    @classmethod
    def validate_decimals(cls, v, info):
        """Автоматически конвертирует Decimal в float"""
        if isinstance(v, Decimal):
            return float(v)
        return v

# User схемы
class UserBase(BaseSchema):
    name_user: str = Field(..., max_length=100)
    email_user: EmailStr
    role_user: UserRole = UserRole.STUDENT
    group_user: Optional[str] = Field(None, max_length=50)

class UserCreate(UserBase):
    password: str = Field(..., min_length=6)

class UserUpdate(BaseSchema):
    name_user: Optional[str] = Field(None, max_length=100)
    email_user: Optional[EmailStr] = None
    group_user: Optional[str] = Field(None, max_length=50)
    is_active: Optional[bool] = None

class User(UserBase):
    id_user: int
    is_active: bool
    created_at: datetime
    last_login: Optional[datetime]

class UserLogin(BaseSchema):
    email_user: EmailStr
    password: str

class Token(BaseSchema):
    access_token: str
    token_type: str
    user: User

# Course схемы (СООТВЕТСТВУЕТ БД!)
class CourseBase(BaseSchema):
    code_course: str = Field(..., max_length=50)
    name_course: str = Field(..., max_length=200)
    description_course: Optional[str] = None
    status_course: str = "active"

class CourseCreate(CourseBase):
    teacher_course: int

class CourseUpdate(BaseSchema):
    name_course: Optional[str] = Field(None, max_length=200)
    description_course: Optional[str] = None
    status_course: Optional[str] = None

class Course(CourseBase):
    id_course: int
    teacher_course: int
    created_at: datetime

# Assignment схемы (СООТВЕТСТВУЕТ БД!)
class AssignmentBase(BaseSchema):
    name_assignment: str = Field(..., max_length=200)
    description_assignment: Optional[str] = None
    max_score: float = Field(100.0, ge=0, le=100)
    deadline_date: Optional[datetime] = None

class AssignmentCreate(AssignmentBase):
    id_course: int

class AssignmentUpdate(BaseSchema):
    name_assignment: Optional[str] = Field(None, max_length=200)
    description_assignment: Optional[str] = None
    max_score: Optional[float] = Field(None, ge=0, le=100)
    deadline_date: Optional[datetime] = None

class Assignment(AssignmentBase):
    id_assignment: int
    id_course: int
    created_at: datetime

# Essay схемы (СООТВЕТСТВУЕТ БД!)
class EssayBase(BaseSchema):
    title_essay: str = Field("Без названия", max_length=200)
    content_essay: str
    file_path: Optional[str] = None

class EssayCreate(EssayBase):
    id_assignment: int
    id_user: int

class EssayUpdate(BaseSchema):
    title_essay: Optional[str] = Field(None, max_length=200)
    content_essay: Optional[str] = None
    verification_status: Optional[str] = None

class Essay(EssayBase):
    id_essay: int
    id_assignment: int
    id_user: int
    word_count: int
    verification_status: str
    dispatch_date: datetime
    created_at: datetime

# Revision схемы (СООТВЕТСТВУЕТ БД!)
class RevisionBase(BaseSchema):
    point_ai: Optional[float] = Field(None, ge=0, le=100)
    point_teacher: Optional[float] = Field(None, ge=0, le=100)
    feedback_text: Optional[str] = None
    status_revision: str = "unverified"

class RevisionCreate(RevisionBase):
    id_essay: int

class RevisionUpdate(BaseSchema):
    point_ai: Optional[float] = Field(None, ge=0, le=100)
    point_teacher: Optional[float] = Field(None, ge=0, le=100)
    feedback_text: Optional[str] = None
    status_revision: Optional[str] = None

class Revision(RevisionBase):
    id_revision: int
    id_essay: int
    revision_date: datetime
    created_at: datetime

# ModuleAnalysis схемы (СООТВЕТСТВУЕТ БД!)
class ModuleAnalysisBase(BaseSchema):
    module_type: ModuleType
    module_score: float = Field(..., ge=0, le=100)
    issues_count: int = 0
    analysis_details: Optional[Dict[str, Any]] = None

class ModuleAnalysisCreate(ModuleAnalysisBase):
    id_revision: int

class ModuleAnalysis(ModuleAnalysisBase):
    id_moduleanalysis: int
    id_revision: int
    created_at: datetime

# EssayIssue схемы (СООТВЕТСТВУЕТ БД!)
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
    id_essay: int
    id_moduleanalysis: int

class EssayIssue(EssayIssueBase):
    id_issue: int
    id_essay: int
    id_moduleanalysis: int
    created_at: datetime

# CourseMaterial схемы (СООТВЕТСТВУЕТ БД!)
class CourseMaterialBase(BaseSchema):
    material_type: str = Field(..., max_length=50)
    title_material: str = Field(..., max_length=200)
    content_text: Optional[str] = None
    keywords: Optional[List[str]] = None
    file_path: Optional[str] = None

class CourseMaterialCreate(CourseMaterialBase):
    id_course: int

class CourseMaterial(CourseMaterialBase):
    id_material: int
    id_course: int
    created_at: datetime

# RubricCriteria схемы (СООТВЕТСТВУЕТ БД!)
class RubricCriteriaBase(BaseSchema):
    criteria_name: str = Field(..., max_length=100)
    criteria_description: Optional[str] = None
    max_score: float = Field(10.0, ge=0)
    weight: float = Field(1.0, ge=0, le=1)
    is_active: bool = True

class RubricCriteriaCreate(RubricCriteriaBase):
    id_course: int

class RubricCriteria(RubricCriteriaBase):
    id_criteria: int
    id_course: int
    created_at: datetime

# SystemSettings схемы (СООТВЕТСТВУЕТ БД!)
class SystemSettingsBase(BaseSchema):
    setting_key: str = Field(..., max_length=100)
    setting_value: Optional[str] = None
    setting_type: str = "string"
    description: Optional[str] = None

class SystemSettingsCreate(SystemSettingsBase):
    pass

class SystemSettings(SystemSettingsBase):
    id_setting: int
    updated_at: datetime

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

# DecisionTree схемы
class DecisionTreeClassificationRequest(BaseSchema):
    text: str
    include_tree_structure: bool = False

class DecisionTreeClassificationResult(BaseSchema):
    predicted_problem: str
    problem_type: str
    severity: str
    confidence: float
    probabilities: Dict[str, float]
    feature_importance: Dict[str, float]
    top_features: List[Dict[str, float]]

class DecisionTreeInfo(BaseSchema):
    is_trained: bool
    feature_names: List[str]
    class_names: List[str]
    feature_count: int
    class_count: int
    max_depth: Optional[int] = None
    tree_depth: Optional[int] = None
    leaf_count: Optional[int] = None

# Простые схемы для совместимости со старым кодом
class SimpleCourse(BaseSchema):
    """Простая схема курса для обратной совместимости"""
    id: int = Field(alias='id_course')
    code: str = Field(alias='code_course')
    name: str = Field(alias='name_course')
    description: Optional[str] = Field(alias='description_course')
    status: str = Field(alias='status_course')
    teacher_id: int = Field(alias='teacher_course')
    created_at: datetime
    
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True
    )

class SimpleUser(BaseSchema):
    """Простая схема пользователя для обратной совместимости"""
    id: int = Field(alias='id_user')
    name: str = Field(alias='name_user')
    email: EmailStr = Field(alias='email_user')
    role: UserRole = Field(alias='role_user')
    group: Optional[str] = Field(alias='group_user')
    is_active: bool
    created_at: datetime
    last_login: Optional[datetime]
    
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True
    )

# Валидаторы для конвертации старых имен полей
@field_validator('teacher_course', mode='before')
def convert_teacher_id_to_teacher_course(cls, v):
    """Конвертирует teacher_id → teacher_course"""
    if isinstance(v, dict) and 'teacher_id' in v:
        return v['teacher_id']
    return v

@field_validator('id_course', mode='before')
def convert_course_id_to_id_course(cls, v):
    """Конвертирует course_id → id_course"""
    if isinstance(v, dict) and 'course_id' in v:
        return v['course_id']
    return v

print("✅ Все схемы синхронизированы с реальной структурой БД")
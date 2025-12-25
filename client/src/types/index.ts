// src/types/index.ts

// Базовые типы пользователя - СОВМЕСТИМОСТЬ С БЭКЕНДОМ
export interface User {
  // Основные поля (из бэкенда)
  id_user: number
  name_user: string
  email_user: string
  role_user: 'student' | 'teacher' | 'admin'
  group_user?: string
  password_hash?: string
  created_at: string
  last_login?: string
  is_active: boolean
  
  // Альтернативные названия для совместимости
  id?: number
  name?: string
  email?: string
  role?: 'student' | 'teacher' | 'admin'
  group?: string
}

// Типы для аутентификации
export interface Token {
  access_token: string
  token_type: string
  user: User
}

// Типы для курсов - СОВМЕСТИМОСТЬ С БЭКЕНДОМ
export interface Course {
  // Основные поля (из бэкенда)
  id_course: number
  teacher_course: number
  code_course: string
  name_course: string
  description_course?: string
  status_course: string
  created_at: string
  
  // Альтернативные названия для совместимости
  id?: number
  code?: string
  name?: string
  description?: string
  status?: string
  teacher_id?: number
}

// Типы для заданий - СОВМЕСТИМОСТЬ С БЭКЕНДОМ
export interface Assignment {
  // Основные поля (из бэкенда)
  id_assignment: number
  id_course: number
  name_assignment: string
  description_assignment?: string
  max_score: number
  deadline_date?: string
  created_at: string
  
  // Альтернативные названия для совместимости
  id?: number
  course_id?: number
  name?: string
  description?: string
  deadline?: string
}

// Типы для эссе - СОВМЕСТИМОСТЬ С БЭКЕНДОМ
export interface Essay {
  // Основные поля (из бэкенда)
  id_essay: number
  id_assignment: number
  id_user: number
  title_essay: string
  content_essay: string
  file_path?: string
  dispatch_date: string
  word_count: number
  verification_status: 'pending' | 'checked_by_ai' | 'checked_by_teacher' | 'completed'
  created_at: string
  
  // Связи (могут быть подгружены)
  assignment?: Assignment
  author?: User
  latest_revision?: Revision
  
  // Альтернативные названия для совместимости
  id?: number
  assignment_id?: number
  author_id?: number
  title?: string
  content?: string
  submitted_at?: string
  status?: string
}

// Типы для проверок/ревизий - СОВМЕСТИМОСТЬ С БЭКЕНДОМ
export interface Revision {
  // Основные поля (из бэкенда)
  id_revision: number
  id_essay: number
  point_ai?: number
  point_teacher?: number
  feedback_text?: string
  revision_date: string
  status_revision: string
  created_at: string
  
  // Детали анализа
  module_analyses?: ModuleAnalysis[]
  essay_issues?: EssayIssue[]
  
  // Альтернативные названия для совместимости
  id?: number
  essay_id?: number
  ai_score?: number
  teacher_score?: number
  reviewed_at?: string
  status?: string
}

// Типы для анализа модулей - СОВМЕСТИМОСТЬ С БЭКЕНДОМ
export interface ModuleAnalysis {
  id_moduleanalysis: number
  id_revision: number
  module_type: string
  module_score: number
  issues_count: number
  analysis_details: Record<string, any>
  created_at: string
}

// Типы для проблем в эссе - СОВМЕСТИМОСТЬ С БЭКЕНДОМ
export interface EssayIssue {
  id_issue: number
  id_essay: number
  id_moduleanalysis: number
  module_type: string
  issue_type: string
  issue_message: string
  position_start?: number
  position_end?: number
  severity: string
  suggestion?: string
  example_text?: string
  created_at: string
}

// Типы для анализа текста (остаются прежними)
export interface AnalysisResult {
  overall_score: number
  modules: Record<string, {
    score: number
    issues_count: number
    issues: Array<{
      type: string
      message: string
      severity: 'low' | 'medium' | 'high'
    }>
    details?: Record<string, any>
  }>
  issues_count: number
  detailed_issues: Array<any>
  recommendations: string[]
  
  // Дополнительные поля для отладки и расширения
  _raw?: any
  _meta?: {
    has_decision_tree?: boolean
    requested_by?: number
    timestamp?: string
  }
}

// Типы для классификации текста
export interface ClassificationResult {
  predicted_problem: string
  problem_type: string
  severity: string
  confidence: number
  probabilities: Record<string, number>
  feature_importance: Record<string, number>
  top_features: [string, number][]
  
  // Дополнительные поля
  _raw?: any
}
// Типы для статистики системы
export interface SystemStats {
  total_users: number
  total_courses: number
  total_essays: number
  active_courses: number
  essays_by_status: {
    pending: number
    checked_by_ai: number
    checked_by_teacher: number
    completed: number
  }
  avg_ai_score: number
  avg_teacher_score: number
  system_load: string
  recent_activities?: Array<{
    user: string
    action: string
    time: string
  }>
}

// Утилитарные типы
export type Status = 'pending' | 'in_progress' | 'completed' | 'error'
export type Role = 'student' | 'teacher' | 'admin'
export type Severity = 'low' | 'medium' | 'high'

// Типы для пагинации
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

// Типы для фильтрации
export interface FilterParams {
  skip?: number
  limit?: number
  id_course?: number
  id_assignment?: number
  id_user?: number
  verification_status?: string
  teacher_id?: number
  role?: string
  course_id?: number
}

export interface FullEssayAnalysis {
  essay: {
    id_essay: number
    title_essay: string
    content_essay: string
    word_count: number
    verification_status: string
    dispatch_date: string
    id_assignment: number
    id_user: number
    file_path?: string
    created_at: string
  }
  analysis: AnalysisResult
  revision?: Revision
  module_analyses?: ModuleAnalysis[]
  essay_issues?: EssayIssue[]
}
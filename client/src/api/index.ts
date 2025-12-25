export * from './auth'
export * from './essays'
export * from './classification'
export * from './users'
export * from './courses'
export * from './assignments'

// НЕТ ДУБЛИРОВАНИЯ!

export interface User {
  id: number
  name: string
  email: string
  role: 'student' | 'teacher' | 'admin'
  group?: string
  is_active: boolean
  created_at: string
  last_login?: string
}

export interface Token {
  access_token: string
  token_type: string
  user: User
}

export interface Course {
  id: number
  code: string
  name: string
  description?: string
  status: string
  teacher_id: number
  created_at: string
}

export interface Assignment {
  id: number
  course_id: number
  name: string
  description?: string
  max_score: number
  deadline?: string
  created_at: string
}

export interface Essay {
  id: number
  assignment_id: number
  author_id: number
  title: string
  content: string
  file_path?: string
  word_count: number
  status: 'pending' | 'checked_by_ai' | 'checked_by_teacher' | 'completed'
  submitted_at: string
  created_at: string
  assignment?: Assignment
  author?: User
}

export interface Revision {
  id: number
  essay_id: number
  ai_score?: number
  teacher_score?: number
  feedback_text?: string
  status: string
  reviewed_at: string
  created_at: string
}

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
}

export interface ClassificationResult {
  predicted_problem: string
  problem_type: string
  severity: string
  confidence: number
  probabilities: Record<string, number>
  feature_importance: Record<string, number>
  top_features: [string, number][]
}


// src/utils/dataTransform.ts
import { Essay, User, Assignment, Revision } from '../types'

// Преобразование эссе из бэкенда в фронтенд формат
export const transformEssay = (backendEssay: any): Essay => ({
  // Основные поля из бэкенда
  id_essay: backendEssay.id_essay,
  id_assignment: backendEssay.id_assignment,
  id_user: backendEssay.id_user,
  title_essay: backendEssay.title_essay,
  content_essay: backendEssay.content_essay,
  file_path: backendEssay.file_path,
  dispatch_date: backendEssay.dispatch_date,
  word_count: backendEssay.word_count || 0,
  verification_status: backendEssay.verification_status,
  created_at: backendEssay.created_at,
  
  // Связи (если есть)
  assignment: backendEssay.assignment ? transformAssignment(backendEssay.assignment) : undefined,
  author: backendEssay.author ? transformUser(backendEssay.author) : undefined,
  latest_revision: backendEssay.latest_revision ? transformRevision(backendEssay.latest_revision) : undefined,
  
  // Альтернативные названия для совместимости
  id: backendEssay.id_essay,
  assignment_id: backendEssay.id_assignment,
  author_id: backendEssay.id_user,
  title: backendEssay.title_essay,
  content: backendEssay.content_essay,
  submitted_at: backendEssay.dispatch_date,
  status: backendEssay.verification_status
})

// Преобразование пользователя
export const transformUser = (backendUser: any): User => ({
  id_user: backendUser.id_user,
  name_user: backendUser.name_user,
  email_user: backendUser.email_user,
  role_user: backendUser.role_user,
  group_user: backendUser.group_user,
  created_at: backendUser.created_at,
  last_login: backendUser.last_login,
  is_active: backendUser.is_active,
  password_hash: backendUser.password_hash,
  
  // Альтернативные названия
  id: backendUser.id_user,
  name: backendUser.name_user,
  email: backendUser.email_user,
  role: backendUser.role_user,
  group: backendUser.group_user
})

// Преобразование задания
export const transformAssignment = (backendAssignment: any): Assignment => ({
  id_assignment: backendAssignment.id_assignment,
  id_course: backendAssignment.id_course,
  name_assignment: backendAssignment.name_assignment,
  description_assignment: backendAssignment.description_assignment,
  max_score: backendAssignment.max_score,
  deadline_date: backendAssignment.deadline_date,
  created_at: backendAssignment.created_at,
  
  // Альтернативные названия
  id: backendAssignment.id_assignment,
  course_id: backendAssignment.id_course,
  name: backendAssignment.name_assignment,
  description: backendAssignment.description_assignment,
  deadline: backendAssignment.deadline_date
})

// Преобразование ревизии
export const transformRevision = (backendRevision: any): Revision => ({
  id_revision: backendRevision.id_revision,
  id_essay: backendRevision.id_essay,
  point_ai: backendRevision.point_ai,
  point_teacher: backendRevision.point_teacher,
  feedback_text: backendRevision.feedback_text,
  revision_date: backendRevision.revision_date,
  status_revision: backendRevision.status_revision,
  created_at: backendRevision.created_at,
  
  // Альтернативные названия
  id: backendRevision.id_revision,
  essay_id: backendRevision.id_essay,
  ai_score: backendRevision.point_ai,
  teacher_score: backendRevision.point_teacher,
  reviewed_at: backendRevision.revision_date,
  status: backendRevision.status_revision
})

// Преобразование массива эссе
export const transformEssays = (backendEssays: any[]): Essay[] => 
  backendEssays.map(transformEssay)

// Преобразование массива ревизий
export const transformRevisions = (backendRevisions: any[]): Revision[] =>
  backendRevisions.map(transformRevision)

// Генерация URL для файлов
export const getFileUrl = (filePath?: string): string | null => {
  if (!filePath) return null
  
  // Если путь уже абсолютный URL
  if (filePath.startsWith('http')) return filePath
  
  // Иначе добавляем базовый URL API
  return `${import.meta.env.VITE_API_URL}/uploads/${filePath}`
}
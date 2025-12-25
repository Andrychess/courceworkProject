// src/api/essays.ts
import { api } from './axios'
import type { Essay, Revision } from '../types'

// Добавляем локальный интерфейс, если тип не экспортируется
interface FullEssayAnalysis {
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
  analysis: any // или более конкретный тип
  revision?: Revision
  module_analyses?: any[]
  essay_issues?: any[]
}

export const essaysApi = {
  
  
  // Получить список работ
  
   getEssays: async (params?: any): Promise<Essay[]> => {
    // Проверяем, используем ли мы мок-режим
    const useMock = localStorage.getItem('api_mode') === 'mock' || 
                    import.meta.env.VITE_USE_MOCK_API === 'true';
    
    if (useMock) {
      console.log('🎭 Используем мок-данные для эссе');
      // Возвращаем мок-данные
        return [
            {
              id_essay: 1,
              title_essay: 'Тестовое эссе',
              content_essay: 'Пример текста...',
              id_assignment: 1,
              id_user: 1,
              verification_status: 'checked_by_ai',
              dispatch_date: new Date().toISOString(),
              created_at: new Date().toISOString(),
              word_count: 150
            }
        ];
    }
    
    try {
      const { data } = await api.get('/essays', { params });
      return data;
    } catch (error: any) {
      console.error('❌ Ошибка получения эссе:', error);
      
      // Автоматически переключаемся на мок-режим при 401
      if (error.response?.status === 401) {
        console.log('🔄 Автоматическое переключение на мок-режим');
        localStorage.setItem('api_mode', 'mock');
        
        // Возвращаем мок-данные
        return essaysApi.getEssays(params); // Рекурсивный вызов с мок-режимом
      }
      
      throw error;
    }
  },
  
  // Получить работу по ID
  getEssay: async (id: number): Promise<Essay> => {
    const { data } = await api.get(`/essays/${id}`)
    
    return {
      id_essay: data.id_essay,
      id_assignment: data.id_assignment,
      id_user: data.id_user,
      title_essay: data.title_essay,
      content_essay: data.content_essay,
      file_path: data.file_path,
      dispatch_date: data.dispatch_date,
      word_count: data.word_count,
      verification_status: data.verification_status,
      created_at: data.created_at,
      
      // Альтернативные названия
      id: data.id_essay,
      assignment_id: data.id_assignment,
      author_id: data.id_user,
      title: data.title_essay,
      content: data.content_essay,
      submitted_at: data.dispatch_date,
      status: data.verification_status
    }
  },
  
  // Создать новую работу (для студента)
  createEssay: async (essayData: {
    id_assignment: number
    id_user: number
    title_essay: string
    content_essay: string
    file_path?: string
  }): Promise<Essay> => {
    const { data } = await api.post('/essays', essayData)
    
    return {
      id_essay: data.id_essay,
      id_assignment: data.id_assignment,
      id_user: data.id_user,
      title_essay: data.title_essay,
      content_essay: data.content_essay,
      file_path: data.file_path,
      dispatch_date: data.dispatch_date,
      word_count: data.word_count,
      verification_status: data.verification_status,
      created_at: data.created_at,
      
      // Альтернативные названия
      id: data.id_essay,
      assignment_id: data.id_assignment,
      author_id: data.id_user,
      title: data.title_essay,
      content: data.content_essay,
      submitted_at: data.dispatch_date,
      status: data.verification_status
    }
  },
  
  // Загрузить файл с работой
  uploadEssayFile: async (file: File, assignmentId: number): Promise<Essay> => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('id_assignment', assignmentId.toString())
    
    const { data } = await api.post('/essays/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    
    return {
      id_essay: data.id_essay,
      id_assignment: data.id_assignment,
      id_user: data.id_user,
      title_essay: data.title_essay,
      content_essay: data.content_essay,
      file_path: data.file_path,
      dispatch_date: data.dispatch_date,
      word_count: data.word_count,
      verification_status: data.verification_status,
      created_at: data.created_at,
      
      // Альтернативные названия
      id: data.id_essay,
      assignment_id: data.id_assignment,
      author_id: data.id_user,
      title: data.title_essay,
      content: data.content_essay,
      submitted_at: data.dispatch_date,
      status: data.verification_status
    }
  },
  
  // Запустить анализ работы (используем analysisApi)
  analyzeEssay: async (essayId: number): Promise<FullEssayAnalysis> => {
    const { data } = await api.post(`/essays/${essayId}/analyze`)
    return data
  },
  
  // Получить историю проверок
  getEssayRevisions: async (essayId: number): Promise<Revision[]> => {
    const { data } = await api.get(`/essays/${essayId}/revisions`)
    
    return Array.isArray(data) ? data.map(revision => ({
      id_revision: revision.id_revision,
      id_essay: revision.id_essay,
      point_ai: revision.point_ai,
      point_teacher: revision.point_teacher,
      feedback_text: revision.feedback_text,
      revision_date: revision.revision_date,
      status_revision: revision.status_revision,
      created_at: revision.created_at,
      
      // Альтернативные названия
      id: revision.id_revision,
      essay_id: revision.id_essay,
      ai_score: revision.point_ai,
      teacher_score: revision.point_teacher,
      reviewed_at: revision.revision_date,
      status: revision.status_revision
    })) : []
  },
  
  // Преподаватель оценивает работу
  reviewEssay: async (essayId: number, reviewData: {
    point_teacher: number
    feedback_text: string
  }): Promise<Revision> => {
    const { data } = await api.post(`/essays/${essayId}/review`, reviewData)
    
    return {
      id_revision: data.id_revision,
      id_essay: data.id_essay,
      point_ai: data.point_ai,
      point_teacher: data.point_teacher,
      feedback_text: data.feedback_text,
      revision_date: data.revision_date,
      status_revision: data.status_revision,
      created_at: data.created_at,
      
      // Альтернативные названия
      id: data.id_revision,
      essay_id: data.id_essay,
      ai_score: data.point_ai,
      teacher_score: data.point_teacher,
      reviewed_at: data.revision_date,
      status: data.status_revision
    }
  },
  
  // Получить работы для проверки (для преподавателя)
  getEssaysForReview: async (params?: {
    skip?: number
    limit?: number
    course_id?: number
  }): Promise<Essay[]> => {
    const { data } = await api.get('/essays/review', { params })
    
    return Array.isArray(data) ? data.map(essay => ({
      id_essay: essay.id_essay,
      id_assignment: essay.id_assignment,
      id_user: essay.id_user,
      title_essay: essay.title_essay,
      content_essay: essay.content_essay,
      file_path: essay.file_path,
      dispatch_date: essay.dispatch_date,
      word_count: essay.word_count,
      verification_status: essay.verification_status,
      created_at: essay.created_at,
      
      // Альтернативные названия
      id: essay.id_essay,
      assignment_id: essay.id_assignment,
      author_id: essay.id_user,
      title: essay.title_essay,
      content: essay.content_essay,
      submitted_at: essay.dispatch_date,
      status: essay.verification_status
    })) : []
  },
  
  getLatestRevision: async (essayId: number): Promise<Revision> => {
    const { data } = await api.get(`/essays/${essayId}/revisions/latest`)
    
    return {
      id_revision: data.id_revision,
      id_essay: data.id_essay,
      point_ai: data.point_ai,
      point_teacher: data.point_teacher,
      feedback_text: data.feedback_text,
      revision_date: data.revision_date,
      status_revision: data.status_revision,
      created_at: data.created_at,
      
      // Альтернативные названия
      id: data.id_revision,
      essay_id: data.id_essay,
      ai_score: data.point_ai,
      teacher_score: data.point_teacher,
      reviewed_at: data.revision_date,
      status: data.status_revision
    }
  },
  
  // Получить работы студента
  getStudentEssays: async (studentId: number, params?: {
    skip?: number
    limit?: number
  }): Promise<Essay[]> => {
    const { data } = await api.get(`/users/${studentId}/essays`, { params })
    
    return Array.isArray(data) ? data.map(essay => ({
      id_essay: essay.id_essay,
      id_assignment: essay.id_assignment,
      id_user: essay.id_user,
      title_essay: essay.title_essay,
      content_essay: essay.content_essay,
      file_path: essay.file_path,
      dispatch_date: essay.dispatch_date,
      word_count: essay.word_count,
      verification_status: essay.verification_status,
      created_at: essay.created_at,
      
      // Альтернативные названия
      id: essay.id_essay,
      assignment_id: essay.id_assignment,
      author_id: essay.id_user,
      title: essay.title_essay,
      content: essay.content_essay,
      submitted_at: essay.dispatch_date,
      status: essay.verification_status
    })) : []
  },
  
  // Экспорт оценок
  exportGrades: async (assignmentId: number): Promise<any> => {
    const { data } = await api.get(`/assignments/${assignmentId}/grades/export`)
    return data
  }
}
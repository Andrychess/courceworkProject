import { api } from './axios'
import type { Assignment } from '../types'

export const assignmentsApi = {
  // Получить список заданий
  getAssignments: async (params?: {
    skip?: number
    limit?: number
    id_course?: number
  }): Promise<Assignment[]> => {
    const { data } = await api.get('/assignments', { params })
    return data
  },

  // Получить задание по ID
  getAssignment: async (id: number): Promise<Assignment> => {
    const { data } = await api.get(`/assignments/${id}`)
    return data
  },

  // Создать новое задание (для преподавателя)
  createAssignment: async (assignmentData: {
    id_course: number
    name_assignment: string
    description_assignment?: string
    max_score: number
    deadline_date?: string
  }): Promise<Assignment> => {
    const { data } = await api.post('/assignments', assignmentData)
    return data
  },

  // Обновить задание
  updateAssignment: async (id: number, assignmentData: Partial<Assignment>): Promise<Assignment> => {
    const { data } = await api.put(`/assignments/${id}`, assignmentData)
    return data
  },

  // Удалить задание
  deleteAssignment: async (id: number): Promise<void> => {
    await api.delete(`/assignments/${id}`)
  }
}
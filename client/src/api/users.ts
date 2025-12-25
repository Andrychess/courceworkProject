import { api } from './axios'
import type { User, SystemStats, UserStats } from '../types'

export const usersApi = {
  // Получить список пользователей (только для админа)
  getUsers: async (params?: {
    skip?: number
    limit?: number
    role?: string
  }): Promise<User[]> => {
    const { data } = await api.get('/users', { params })
    return data
  },

  // Получить пользователя по ID
  getUser: async (id: number): Promise<User> => {
    const { data } = await api.get(`/users/${id}`)
    return data
  },

  // Создать пользователя (для админа)
  createUser: async (userData: {
    name_user: string
    email_user: string
    password: string
    role_user: string
    group_user?: string
  }): Promise<User> => {
    const { data } = await api.post('/users', userData)
    return data
  },

  // Обновить пользователя
  updateUser: async (id: number, userData: Partial<User>): Promise<User> => {
    const { data } = await api.put(`/users/${id}`, userData)
    return data
  },

  // Удалить пользователя
  deleteUser: async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`)
  },

  // Получить статистику системы
  getSystemStats: async (): Promise<SystemStats> => {
    const { data } = await api.get('/analysis/stats/system')
    return data
  },

  // Получить статистику пользователя
  getUserStats: async (userId: number): Promise<UserStats> => {
    const { data } = await api.get(`/analysis/stats/user/${userId}`)
    return data
  },

  getStudentStats: async (studentId: number): Promise<any> => {
  const { data } = await api.get(`/users/${studentId}/stats`)
  return data
},

// Полусить статистику преподавателя
  getTeacherStats: async (teacherId: number): Promise<any> => {
    const { data } = await api.get(`/users/${teacherId}/teacher-stats`)
    return data
  }
}
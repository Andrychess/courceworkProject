import { api } from './axios'
import type { Course } from '../types'

export const coursesApi = {
  // Получить список курсов
  getCourses: async (params?: {
    skip?: number
    limit?: number
    teacher_course?: number
  }): Promise<Course[]> => {
    const { data } = await api.get('/courses', { params })
    return data
  },

  // Получить курс по ID
  getCourse: async (id: number): Promise<Course> => {
    const { data } = await api.get(`/courses/${id}`)
    return data
  },

  // Создать новый курс
  createCourse: async (courseData: {
    code_course: string
    name_course: string
    description_course?: string
    status_course?: string
    teacher_course: number
  }): Promise<Course> => {
    const { data } = await api.post('/courses', courseData)
    return data
  },

  // Добавить студента на курс
  addStudentToCourse: async (courseId: number, studentId: number): Promise<void> => {
    await api.post(`/courses/${courseId}/students`, { student_id: studentId })
  },

  // Получить студентов курса
  getCourseStudents: async (courseId: number): Promise<any[]> => {
    const { data } = await api.get(`/courses/${courseId}/students`)
    return data
  },

  // Удалить студента с курса
  removeStudentFromCourse: async (courseId: number, studentId: number): Promise<void> => {
    await api.delete(`/courses/${courseId}/students/${studentId}`)
  }
}
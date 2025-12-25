import { api } from '../api/axios'

export async function testCreateAssignment() {
  const token = localStorage.getItem('access_token')
  console.log('🔑 Токен в localStorage:', token ? token.substring(0, 20) + '...' : 'Нет токена')

  try {
    // Проверяем доступ к API
    const testData = {
      id_course: 1,
      name_assignment: 'Тестовое задание',
      description_assignment: 'Тестовое описание',
      max_score: 100,
      deadline_date: new Date().toISOString()
    }

    console.log('📤 Отправка тестового задания:', testData)

    const response = await api.post('/assignments', testData, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    })

    console.log('✅ Успех:', response.data)
    return response.data
  } catch (error: any) {
    console.error('❌ Ошибка:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    })
    throw error
  }
}

// Функция для проверки текущего пользователя
export async function testCurrentUser() {
  try {
    const response = await api.get('/auth/me')
    console.log('👤 Текущий пользователь:', response.data)
    return response.data
  } catch (error) {
    console.error('❌ Ошибка получения пользователя:', error)
    return null
  }
}

// Функция для проверки доступных курсов
export async function testTeacherCourses(teacherId: number) {
  try {
    const response = await api.get('/courses', {
      params: { teacher_course: teacherId }
    })
    console.log('📚 Курсы преподавателя:', response.data)
    return response.data
  } catch (error) {
    console.error('❌ Ошибка получения курсов:', error)
    return []
  }
}
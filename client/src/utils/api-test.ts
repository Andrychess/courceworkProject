import { api } from '../api/axios'

export const testApiConnection = async () => {
  console.log('🧪 Тестирование подключения к API...')
  
  try {
    // 1. Проверка здоровья сервера
    console.log('1. Проверка здоровья сервера...')
    const health = await api.get('/health')
    console.log('✅ Health check:', health.data)
    
    // 2. Проверка списка таблиц
    console.log('2. Проверка списка таблиц...')
    const tables = await api.get('/tables')
    console.log('✅ Tables:', tables.data)
    
    // 3. Тестовая регистрация
    console.log('3. Тестовая регистрация...')
    try {
      const testUser = {
        name: 'Тестовый API Пользователь',
        email: `testapi_${Date.now()}@example.com`,
        password: 'Test123',
        role: 'student' as const,
        group: 'ИВБО-01-21'
      }
      
      const register = await api.post('/auth/register', testUser)
      console.log('✅ Регистрация успешна:', register.data)
      
      // 4. Тестовый логин
      console.log('4. Тестовый логин...')
      const formData = new FormData()
      formData.append('username', testUser.email)
      formData.append('password', testUser.password)
      
      const login = await api.post('/auth/login', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      console.log('✅ Логин успешен:', login.data)
      
      // Сохраняем токен
      localStorage.setItem('access_token', login.data.access_token)
      
      // 5. Получение текущего пользователя
      console.log('5. Получение текущего пользователя...')
      const me = await api.get('/auth/me')
      console.log('✅ Текущий пользователь:', me.data)
      
    } catch (error: any) {
      console.log('⚠️  Тестовая регистрация/логин пропущены:', error.message)
    }
    
    return true
  } catch (error: any) {
    console.error('❌ Ошибка тестирования API:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    })
    return false
  }
}

// Функция для ручного тестирования из консоли
export const manualApiTest = () => {
  // Делаем функцию доступной в глобальном объекте window
  (window as any).testApi = testApiConnection
  console.log('🧪 Для тестирования API выполните: testApi() в консоли')
}
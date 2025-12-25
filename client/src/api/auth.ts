import { api } from './axios'
import type { User, Token } from '../types'

export const authApi = {
  login: async (email: string, password: string): Promise<Token> => {
    try {
      const formData = new FormData();
      formData.append('username', email);
      formData.append('password', password);
      
      // Пробуем разные форматы
      const { data } = await api.post('/auth/login', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      console.log('✅ Login response:', data);
      
      // ВАЖНО: Адаптируем ответ под разные форматы
      const tokenResponse = {
        access_token: data.access_token || data.token || data.accessToken,
        token_type: data.token_type || 'Bearer',
        user: data.user || data
      };
      
      // Сохраняем токен
      if (tokenResponse.access_token) {
        localStorage.setItem('access_token', tokenResponse.access_token);
        console.log('🔑 Токен сохранен:', tokenResponse.access_token.substring(0, 20) + '...');
      } else {
        console.error('❌ Токен не найден в ответе:', data);
      }
      
      return tokenResponse;
    } catch (error: any) {
      console.error('Login ошибка:', error.response?.data || error.message);
      throw error;
    }
  },

  register: async (userData: any): Promise<Token> => {
    console.log('Отправка данных регистрации:', userData)
    
    // Правильный формат согласно схеме UserCreate
    const correctFormat = {
      name: userData.name.trim(),       // Обязательно name, а не full_name
      email: userData.email.trim(),
      password: userData.password,
      role: userData.role,
      // Группа добавляется только если она есть и не пустая
      ...(userData.group && userData.group.trim() ? { group: userData.group.trim() } : {})
    }
    
    console.log('Формат для отправки:', correctFormat)
    
    try {
      const { data } = await api.post('/auth/register', correctFormat, {
        headers: {
          'Content-Type': 'application/json',
        },
      })
      console.log('Регистрация успешна:', data)
      return data
    } catch (error: any) {
      console.error('Регистрация ошибка:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      })
      throw error
    }
  },

  getCurrentUser: async (): Promise<User> => {
    try {
      const { data } = await api.get('/auth/me')
      console.log('Текущий пользователь:', data)
      return data
    } catch (error: any) {
      console.error('Ошибка получения пользователя:', error.response?.data || error.message)
      throw error
    }
  },
}
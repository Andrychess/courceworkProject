import axios from 'axios'
import { toast } from 'react-hot-toast'

export const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Accept': 'application/json',
  }
})

// Перехватчик запросов
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  
  if (token) {
    // Проверяем формат токена
    console.log('🔑 Токен найден:', token.substring(0, 20) + '...')
    config.headers.Authorization = `Bearer ${token}`
  } else {
    console.warn('⚠️ Токен не найден в localStorage')
  }

  // Логируем запросы для отладки
  console.log('📤 API Request:', {
    url: config.url,
    method: config.method?.toUpperCase(),
    hasToken: !!token,
    data: config.data ? JSON.parse(JSON.stringify(config.data)) : null,
    headers: {
      ...config.headers,
      // Не логируем полный токен в целях безопасности
      Authorization: config.headers.Authorization ? 'Bearer ***' : undefined
    }
  })

  return config
})

// Перехватчик ответов
api.interceptors.request.use((config) => {
  // Пробуем получить токен из разных мест
  let token = localStorage.getItem('access_token');
  
  if (!token) {
    // Проверяем альтернативные ключи
    token = localStorage.getItem('token') || 
            localStorage.getItem('auth_token') || 
            localStorage.getItem('authToken');
  }
  
  console.log('🔍 Axios Interceptor - Токен:', token ? 'Найден' : 'Не найден');
  
  if (token) {
    // Убедитесь, что нет лишних кавычек или пробелов
    token = token.trim().replace(/^["']|["']$/g, '');
    
    // Пробуем разные форматы заголовка
    config.headers.Authorization = `Bearer ${token}`;
    // Также добавляем альтернативные заголовки
    config.headers['X-Auth-Token'] = token;
    
    console.log('📤 Заголовок Authorization установлен');
  }
  
  // Добавляем обязательные заголовки
  config.headers['Accept'] = 'application/json';
  config.headers['Content-Type'] = config.headers['Content-Type'] || 'application/json';
  
  return config;
});
import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { store } from './store'
import './index.css'
import { manualApiTest } from './utils/api-test'

const queryClient = new QueryClient()

// Запускаем тестирование API в режиме разработки
if (import.meta.env.DEV) {
  manualApiTest()
  console.log('🚀 Development mode activated');
  
  // Автоматически устанавливаем мок-режим если нет бэкенда
  if (!localStorage.getItem('api_mode')) {
    localStorage.setItem('api_mode', 'mock');
    console.log('🎭 Автоматически включен мок-режим');
  }
  
  // Проверяем и устанавливаем токен если нужно
  setTimeout(() => {
    const token = localStorage.getItem('access_token');
    if (!token && window.location.pathname !== '/login') {
      console.log('🔧 DEV: Устанавливаем тестовый токен');
      localStorage.setItem('access_token', 'dev-test-token-123');
    }
  }, 1000);
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </QueryClientProvider>
    </Provider>
  </React.StrictMode>,
)
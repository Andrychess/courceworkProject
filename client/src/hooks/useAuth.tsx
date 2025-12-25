import { createContext, useContext, useEffect, useState } from 'react'
import { authApi } from '../api/auth'
import type { User } from '../types'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (userData: any) => Promise<void>
  logout: () => void
  updateUser: (userData: Partial<User>) => void
  checkAuth: () => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const checkAuth = async (): Promise<boolean> => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      console.log('❌ Токен не найден')
      return false
    }

    try {
      const currentUser = await authApi.getCurrentUser()
      setUser(currentUser)
      console.log('✅ Пользователь авторизован:', currentUser.name)
      return true
    } catch (error) {
      console.error('❌ Ошибка проверки авторизации:', error)
      localStorage.removeItem('access_token')
      setUser(null)
      return false
    }
  }

  useEffect(() => {
    const initAuth = async () => {
      console.log('🔄 Инициализация аутентификации...')
      await checkAuth()
      setIsLoading(false)
    }

    initAuth()
  }, [])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      console.log('🔄 Попытка входа:', email)
      const { access_token, user } = await authApi.login(email, password)
      localStorage.setItem('access_token', access_token)
      setUser(user)
      console.log('✅ Вход успешен:', user.name)
    } catch (error: any) {
      console.error('❌ Ошибка входа:', error.response?.data || error.message)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (userData: any) => {
    try {
      console.log('🔄 Попытка регистрации:', userData.email)
      const { access_token, user } = await authApi.register(userData)
      localStorage.setItem('access_token', access_token)
      setUser(user)
      console.log('✅ Регистрация успешна:', user.name)
    } catch (error: any) {
      console.error('❌ Ошибка регистрации:', error.response?.data || error.message)
      throw error
    }
  }

  const logout = () => {
    console.log('👋 Выход из системы')
    localStorage.removeItem('access_token')
    setUser(null)
    window.location.href = '/login'
  }

  const updateUser = (userData: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...userData } : null)
  }

  const contextValue: AuthContextType = {
    user,
    isLoading,
    login,
    register,
    logout,
    updateUser,
    checkAuth,
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
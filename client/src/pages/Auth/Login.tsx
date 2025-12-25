import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { TestAccounts } from '../../components/common/TestAccounts'
import { FileText, ChevronDown, ChevronUp } from 'lucide-react'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [showTestAccounts, setShowTestAccounts] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err: any) {
      console.error('Login error:', err)
      
      if (err.response?.data?.detail) {
        if (typeof err.response.data.detail === 'string') {
          setError(err.response.data.detail)
        } else {
          setError('Неверный email или пароль')
        }
      } else {
        setError('Ошибка входа. Пожалуйста, попробуйте снова.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-primary-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700">
            <FileText className="h-8 w-8 text-white" />
          </div>
          <h1 className="mt-6 text-4xl font-extrabold text-gray-900">
            Essay Scoring System
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Система автоматической оценки письменных работ
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Форма входа */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Вход в систему</h2>
            
            <form className="space-y-6" onSubmit={handleSubmit}>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}
              
              <div className="space-y-4">
                <Input
                  label="Email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Введите ваш email"
                />
                <Input
                  label="Пароль"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Введите ваш пароль"
                />
              </div>

              <div>
                <Button
                  type="submit"
                  fullWidth
                  disabled={isLoading}
                  size="lg"
                >
                  {isLoading ? 'Вход...' : 'Войти в систему'}
                </Button>
              </div>

              <div className="text-center">
                <Link
                  to="/register"
                  className="font-medium text-primary-600 hover:text-primary-500"
                >
                  Нет аккаунта? Зарегистрироваться
                </Link>
              </div>
            </form>

            {/* Кнопка показа тестовых аккаунтов */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <button
                onClick={() => setShowTestAccounts(!showTestAccounts)}
                className="w-full flex items-center justify-center p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span className="font-medium text-gray-700">
                  {showTestAccounts ? 'Скрыть тестовые аккаунты' : 'Показать тестовые аккаунты'}
                </span>
                {showTestAccounts ? (
                  <ChevronUp className="h-5 w-5 ml-2 text-gray-500" />
                ) : (
                  <ChevronDown className="h-5 w-5 ml-2 text-gray-500" />
                )}
              </button>
            </div>
          </div>

          {/* Информация о системе */}
          <div className="space-y-8">
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Возможности системы</h2>
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-blue-600 font-bold">📝</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="font-medium text-gray-900">Автоматическая проверка работ</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      ИИ анализирует грамматику, структуру, стиль и релевантность текста
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <span className="text-green-600 font-bold">🎯</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="font-medium text-gray-900">Классификация проблем</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Дерево решений определяет основные типы ошибок в тексте
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <span className="text-purple-600 font-bold">👨‍🏫</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="font-medium text-gray-900">Разные роли пользователей</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Студенты, преподаватели и администраторы имеют разные права доступа
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl shadow-xl p-8 text-white">
              <h2 className="text-2xl font-bold mb-4">Для разработчиков</h2>
              <div className="space-y-3">
                <div className="flex items-center">
                  <span className="text-lg mr-2">🌐</span>
                  <span>Frontend: React + TypeScript + Vite</span>
                </div>
                <div className="flex items-center">
                  <span className="text-lg mr-2">⚡</span>
                  <span>Backend: FastAPI + PostgreSQL</span>
                </div>
                <div className="flex items-center">
                  <span className="text-lg mr-2">🤖</span>
                  <span>ML: Scikit-learn + Decision Trees</span>
                </div>
                <div className="flex items-center">
                  <span className="text-lg mr-2">🎨</span>
                  <span>UI: Tailwind CSS + Framer Motion</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Тестовые аккаунты (раскрывающийся блок) */}
        {showTestAccounts && (
          <div className="mt-12 animate-fade-in">
            <TestAccounts />
          </div>
        )}

        {/* Футер */}
        <div className="mt-12 text-center text-gray-500 text-sm">
          <p>© 2024 Essay Scoring System. Система для автоматической оценки письменных работ.</p>
          <p className="mt-1">Версия 1.0.0 | Для демонстрационных целей</p>
        </div>
      </div>
    </div>
  )
}
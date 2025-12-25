import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { TestAccounts } from '../../components/common/TestAccounts'
import { FileText, ChevronDown, ChevronUp, Check, X } from 'lucide-react'
import toast from 'react-hot-toast'

const roles = [
  { value: 'student', label: 'Студент' },
  { value: 'teacher', label: 'Преподаватель' },
]

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    group: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showTestAccounts, setShowTestAccounts] = useState(true)

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Введите ФИО'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Введите email'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Введите корректный email'
    }

    if (!formData.password) {
      newErrors.password = 'Введите пароль'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Пароль должен содержать минимум 6 символов'
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Пароли не совпадают'
    }

    if (!formData.role) {
      newErrors.role = 'Выберите роль'
    }

    return newErrors
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const validationErrors = validateForm()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsLoading(true)
    setErrors({})

    try {
      // Формируем данные для регистрации
     const userData = {
        name: formData.name.trim(),     // Используем name
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
        group: formData.group.trim() || undefined // Оставляем как было
      };
      console.log('Регистрируемся с данными:', userData);
      await register(userData);

      console.log('Registering with:', userData)
      
      await register(userData)
      toast.success('Регистрация успешна!')
      navigate('/dashboard')
    } catch (err: any) {
      console.error('Registration error:', err)
      
      // Парсим ошибки валидации от FastAPI
      if (err.response?.data?.detail) {
        const detail = err.response.data.detail
        
        if (Array.isArray(detail)) {
          const validationErrors: Record<string, string> = {}
          detail.forEach((error: any) => {
            const field = error.loc?.[1] || 'general'
            const msg = error.msg || 'Ошибка валидации'
            validationErrors[field] = msg
          })
          setErrors(validationErrors)
          
          // Показываем первую ошибку
          const firstError = detail[0]?.msg || 'Ошибка валидации'
          toast.error(firstError)
        } else if (typeof detail === 'string') {
          toast.error(detail)
          setErrors({ general: detail })
        } else {
          toast.error('Ошибка регистрации')
        }
      } else {
        toast.error(err.response?.data?.message || 'Ошибка регистрации')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
    
    // Очищаем ошибку при изменении
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  // Проверка сложности пароля
  const passwordRequirements = [
    { label: 'Минимум 6 символов', met: formData.password.length >= 6 },
    { label: 'Заглавная буква', met: /[A-Z]/.test(formData.password) },
    { label: 'Цифра', met: /[0-9]/.test(formData.password) },
  ]

  // Проверка совпадения паролей
  const passwordsMatch = formData.password === formData.confirmPassword

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-primary-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700">
            <FileText className="h-8 w-8 text-white" />
          </div>
          <h1 className="mt-6 text-4xl font-extrabold text-gray-900">
            Регистрация в системе
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Создайте аккаунт для доступа ко всем возможностям
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Форма регистрации */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Создать новый аккаунт</h2>

              <form className="space-y-6" onSubmit={handleSubmit}>
                {errors.general && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {errors.general}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="ФИО *"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Иванов Иван Иванович"
                    error={errors.name}
                  />

                  <Input
                    label="Email *"
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="example@university.ru"
                    error={errors.email}
                  />

                  <div>
                    <Input
                      label="Пароль *"
                      type="password"
                      name="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Минимум 6 символов"
                      error={errors.password}
                    />
                    
                    {formData.password && (
                      <div className="mt-2 space-y-1">
                        {passwordRequirements.map((req, idx) => (
                          <div key={idx} className="flex items-center text-xs">
                            {req.met ? (
                              <Check className="h-3 w-3 text-green-500 mr-1" />
                            ) : (
                              <X className="h-3 w-3 text-red-500 mr-1" />
                            )}
                            <span className={req.met ? 'text-green-600' : 'text-gray-500'}>
                              {req.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <Input
                      label="Подтвердите пароль *"
                      type="password"
                      name="confirmPassword"
                      required
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Повторите пароль"
                      error={errors.confirmPassword}
                    />
                    
                    {formData.confirmPassword && (
                      <div className="mt-2 text-xs">
                        {passwordsMatch ? (
                          <span className="text-green-600 flex items-center">
                            <Check className="h-3 w-3 mr-1" />
                            Пароли совпадают
                          </span>
                        ) : (
                          <span className="text-red-600 flex items-center">
                            <X className="h-3 w-3 mr-1" />
                            Пароли не совпадают
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <Select
                    label="Роль *"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    options={roles}
                    error={errors.role}
                  />

                  <Input
                    label="Группа/Кафедра"
                    name="group"
                    value={formData.group}
                    onChange={handleChange}
                    placeholder="ИВБО-01-21 или Кафедра информатики"
                    error={errors.group}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Уже есть аккаунт?{' '}
                    <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
                      Войти
                    </Link>
                  </div>
                  <Button
                    type="submit"
                    disabled={isLoading}
                    size="lg"
                  >
                    {isLoading ? 'Регистрация...' : 'Создать аккаунт'}
                  </Button>
                </div>
              </form>
            </div>

            {/* Кнопка показа тестовых аккаунтов */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <button
                onClick={() => setShowTestAccounts(!showTestAccounts)}
                className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-yellow-600 font-bold">🔑</span>
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-gray-900">
                      {showTestAccounts ? 'Скрыть тестовые аккаунты' : 'Показать тестовые аккаунты'}
                    </div>
                    <div className="text-sm text-gray-600">
                      Готовые аккаунты для быстрого тестирования
                    </div>
                  </div>
                </div>
                {showTestAccounts ? (
                  <ChevronUp className="h-5 w-5 text-gray-500" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-gray-500" />
                )}
              </button>
            </div>
          </div>

          {/* Информационная панель */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="font-bold text-gray-900 mb-4">Преимущества регистрации</h3>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-sm text-gray-600">Автоматическая проверка работ</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-sm text-gray-600">Детальная аналитика</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-sm text-gray-600">История всех работ</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-sm text-gray-600">Уведомления о результатах</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl shadow-xl p-6 text-white">
              <h3 className="font-bold mb-3">Для студентов</h3>
              <p className="text-sm mb-4">
                Отправляйте работы, получайте мгновенную обратную связь от ИИ
              </p>
              <div className="text-xs opacity-80">
                • Анализ грамматики и стиля<br />
                • Рекомендации по улучшению<br />
                • Сравнение с предыдущих работ
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-2xl shadow-xl p-6 text-white">
              <h3 className="font-bold mb-3">Для преподавателей</h3>
              <p className="text-sm mb-4">
                Создавайте курсы, задания и экономьте время на проверке
              </p>
              <div className="text-xs opacity-80">
                • Массовая проверка работ<br />
                • Статистика по группам<br />
                • Индивидуальные комментарии
              </div>
            </div>
          </div>
        </div>

        {/* Тестовые аккаунты */}
        {showTestAccounts && (
          <div className="mt-12 animate-fade-in">
            <TestAccounts />
          </div>
        )}

        {/* Футер */}
        <div className="mt-12 text-center text-gray-500 text-sm">
          <p>Регистрируясь, вы соглашаетесь с условиями использования системы</p>
          <p className="mt-1">Все данные защищены и используются только в учебных целях</p>
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-200">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={async () => {
            console.log('Testing registration formats...')
            
            const testFormats = [
              { username: 'test@example.com', password: 'Test123', full_name: 'Тест', role: 'student' },
              { email: 'test@example.com', password: 'Test123', full_name: 'Тест', role: 'student' },
              { email: 'test@example.com', password: 'Test123', name: 'Тест', role: 'student' },
              { email: 'test@example.com', password: 'Test123', full_name: 'Тест', role: 'student', is_active: true },
              { email: 'test@example.com', password: 'Test123', full_name: 'Тест', role: 'student', group: null }
            ]
            
            for (const format of testFormats) {
              try {
                const response = await fetch('/api/auth/register', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(format)
                })
                
                const data = await response.json()
                console.log(`Format ${JSON.stringify(format)}:`, {
                  status: response.status,
                  data: data
                })
              } catch (error) {
                console.log(`Format ${JSON.stringify(format)} failed:`, error)
              }
            }
          }}
        >
          Тест форматов (в консоль)
        </Button>
      </div>
    </div>
  )
}

const testRegistrationDirectly = async () => {
  const testData = {
    name: 'Тестовый Пользователь',
    email: 'test@example.com',
    password: 'Test123',
    confirmPassword: 'Test123',
    role: 'student',
    group: 'Тестовая группа'
  }

  const userData = {
    full_name: testData.name,
    email: testData.email,
    password: testData.password,
    role: testData.role,
    group: testData.group
  }

  console.log('Testing registration with:', userData)

  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(userData)
    })

    const data = await response.json()
    console.log('Response:', {
      status: response.status,
      statusText: response.statusText,
      data: data
    })

    if (!response.ok) {
      console.error('Registration failed:', data)
    }

    return { response, data }
  } catch (error) {
    console.error('Fetch error:', error)
    throw error
  }
}

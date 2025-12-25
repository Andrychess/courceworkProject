import { useState } from 'react'
import { Copy, Check, User, Mail, Lock, BookOpen, Users, Settings } from 'lucide-react'
import toast from 'react-hot-toast'

const REAL_PASSWORDS = {
  'admin@example.com': 'admin123',
  'teacher@example.com': 'teacher123', 
  'student@example.com': 'student123'
}

const testAccounts = [
  {
    role: 'student',
    title: 'Студент',
    icon: BookOpen,
    description: 'Может отправлять работы, просматривать свои результаты',
    accounts: [
      {
        name: 'Иванов Иван (студент)',
        email: 'student@example.com',
        password: 'student123',
        group: 'ИВБО-01-21',
      },
      {
        name: 'Петров Петр (студент)',
        email: 'student2@example.com',
        password: 'student123',
        group: 'ИВБО-02-21',
      },
    ],
  },
  {
    role: 'teacher',
    title: 'Преподаватель',
    icon: Users,
    description: 'Может создавать курсы, задания, проверять работы студентов',
    accounts: [
      {
        name: 'Сидоров Сергей (преподаватель)',
        email: 'teacher@example.com',
        password: 'teacher123',
        group: 'Кафедра информатики',
      },
    ],
  },
  {
    role: 'admin',
    title: 'Администратор',
    icon: Settings,
    description: 'Полный доступ ко всем функциям системы',
    accounts: [
      {
        name: 'Администратор системы',
        email: 'admin@example.com',
        password: 'admin123',
        group: 'Администрация',
      },
    ],
  },
]

export function TestAccounts() {
  const [copied, setCopied] = useState<string | null>(null)

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text)
    setCopied(type)
    toast.success(`Скопировано: ${text}`)
    
    setTimeout(() => {
      setCopied(null)
    }, 2000)
  }

  const quickLogin = (email: string, password: string) => {
    // Автозаполнение полей формы
    const emailInput = document.querySelector('input[type="email"]') as HTMLInputElement
    const passwordInput = document.querySelector('input[type="password"]') as HTMLInputElement
    
    if (emailInput) emailInput.value = email
    if (passwordInput) passwordInput.value = password
    
    // Диспатч событий для обновления состояния в React
    if (emailInput) emailInput.dispatchEvent(new Event('input', { bubbles: true }))
    if (passwordInput) passwordInput.dispatchEvent(new Event('input', { bubbles: true }))
    
    toast.success(`Данные для ${email} подставлены в форму`)
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          🔐 Тестовые аккаунты для демонстрации
        </h2>
        <p className="text-gray-600">
          Используйте эти аккаунты для быстрого тестирования системы. 
          Нажмите на email/пароль для копирования или на кнопку "Быстрый вход".
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {testAccounts.map((accountType) => (
          <div key={accountType.role} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                <accountType.icon className="h-5 w-5 text-white" />
              </div>
              <div className="ml-3">
                <h3 className="text-lg font-semibold text-gray-900">{accountType.title}</h3>
                <p className="text-sm text-gray-500">{accountType.description}</p>
              </div>
            </div>

            <div className="space-y-4">
              {accountType.accounts.map((account, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center mb-3">
                    <User className="h-5 w-5 text-gray-400 mr-2" />
                    <span className="font-medium">{account.name}</span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Mail className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-600">Email:</span>
                      </div>
                      <button
                        onClick={() => copyToClipboard(account.email, `email-${accountType.role}-${index}`)}
                        className="flex items-center text-sm font-mono bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded"
                      >
                        {account.email}
                        {copied === `email-${accountType.role}-${index}` ? (
                          <Check className="h-3 w-3 ml-2 text-green-500" />
                        ) : (
                          <Copy className="h-3 w-3 ml-2 text-gray-400" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Lock className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-600">Пароль:</span>
                      </div>
                      <button
                        onClick={() => copyToClipboard(account.password, `password-${accountType.role}-${index}`)}
                        className="flex items-center text-sm font-mono bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded"
                      >
                        {account.password}
                        {copied === `password-${accountType.role}-${index}` ? (
                          <Check className="h-3 w-3 ml-2 text-green-500" />
                        ) : (
                          <Copy className="h-3 w-3 ml-2 text-gray-400" />
                        )}
                      </button>
                    </div>

                    <div className="text-xs text-gray-500 mt-2">
                      Группа: {account.group}
                    </div>

                    <button
                      onClick={() => quickLogin(account.email, account.password)}
                      className="w-full mt-3 px-4 py-2 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-lg text-sm font-medium transition-colors"
                    >
                      🚀 Быстрый вход с этими данными
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">Важная информация</h3>
            <div className="mt-2 text-sm text-yellow-700">
              <ul className="list-disc pl-5 space-y-1">
                <li>Все пароли хранятся в зашифрованном виде в реальной БД</li>
                <li>Это тестовые аккаунты для демонстрации функционала</li>
                <li>В продакшене используйте надежные пароли и 2FA</li>
                <li>Система создает этих пользователей автоматически при первом запуске</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
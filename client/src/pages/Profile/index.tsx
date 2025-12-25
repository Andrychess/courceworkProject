import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { User, Mail, BookOpen, Calendar, Award } from 'lucide-react'

export default function Profile() {
  const { user } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    group: user?.group || '',
  })

  const stats = [
    { label: 'Работ отправлено', value: '8', icon: BookOpen, color: 'bg-blue-500' },
    { label: 'Средняя оценка', value: '85.2', icon: Award, color: 'bg-green-500' },
    { label: 'Активных курсов', value: '3', icon: Calendar, color: 'bg-purple-500' },
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Здесь будет логика обновления профиля
    setIsEditing(false)
    alert('Профиль обновлен!')
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  if (!user) return null

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Мой профиль</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card title="Основная информация">
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div className="flex items-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center">
                    <User className="h-10 w-10 text-white" />
                  </div>
                  <div className="ml-6">
                    <h2 className="text-xl font-semibold text-gray-900">{user.name}</h2>
                    <p className="text-gray-600 capitalize">{user.role}</p>
                    {user.group && (
                      <p className="text-gray-600">{user.group}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="ФИО"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                  <Input
                    label="Email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                  <Input
                    label="Группа/Кафедра"
                    name="group"
                    value={formData.group}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                  <Input
                    label="Дата регистрации"
                    value={new Date(user.created_at).toLocaleDateString('ru-RU')}
                    disabled
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  {isEditing ? (
                    <>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => {
                          setIsEditing(false)
                          setFormData({
                            name: user.name,
                            email: user.email,
                            group: user.group || '',
                          })
                        }}
                      >
                        Отмена
                      </Button>
                      <Button type="submit">
                        Сохранить изменения
                      </Button>
                    </>
                  ) : (
                    <Button
                      type="button"
                      onClick={() => setIsEditing(true)}
                    >
                      Редактировать профиль
                    </Button>
                  )}
                </div>
              </div>
            </form>
          </Card>
        </div>

        <div>
          <Card title="Статистика">
            <div className="space-y-4">
              {stats.map((stat, index) => (
                <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <div className={`${stat.color} p-2 rounded-lg`}>
                    <stat.icon className="h-5 w-5 text-white" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                    <p className="text-xl font-semibold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="font-medium text-gray-900 mb-3">Последняя активность</h3>
              <div className="space-y-2">
                <div className="flex items-center text-sm text-gray-600">
                  <Mail className="h-4 w-4 mr-2 text-gray-400" />
                  <span>Вход в систему: {new Date().toLocaleDateString('ru-RU')}</span>
                </div>
                {user.last_login && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                    <span>Предыдущий вход: {new Date(user.last_login).toLocaleDateString('ru-RU')}</span>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
import { useState } from 'react'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Loader } from '../../components/common/Loader'
import { Users, BarChart3, Settings, RefreshCw, AlertTriangle } from 'lucide-react'

export default function Admin() {
  const [isLoading, setIsLoading] = useState(false)
  const [systemStats, setSystemStats] = useState({
    totalUsers: 156,
    totalCourses: 24,
    totalEssays: 342,
    essaysByStatus: {
      pending: 45,
      checked_by_ai: 123,
      checked_by_teacher: 89,
      completed: 85,
    },
    avgAiScore: 82.5,
    avgTeacherScore: 85.2,
  })

  const [recentActivities] = useState([
    { user: 'Иванов И.И.', action: 'Отправил новую работу', time: '10 минут назад' },
    { user: 'Петров П.П.', action: 'Проверил 3 работы', time: '1 час назад' },
    { user: 'Сидоров С.С.', action: 'Создал новый курс', time: '3 часа назад' },
    { user: 'Система', action: 'Переобучена модель ИИ', time: '5 часов назад' },
  ])

  const handleRetrainModel = () => {
    setIsLoading(true)
    // Имитация переобучения модели
    setTimeout(() => {
      setIsLoading(false)
      alert('Модель успешно переобучена!')
    }, 3000)
  }

  const handleSystemCheck = () => {
    alert('Проверка системы выполнена успешно! Все службы работают нормально.')
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Административная панель</h1>
        <div className="flex space-x-3">
          <Button variant="secondary" onClick={handleSystemCheck}>
            <Settings className="h-4 w-4 mr-2" />
            Проверить систему
          </Button>
          <Button onClick={handleRetrainModel} disabled={isLoading}>
            {isLoading ? (
              <Loader size="sm" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Переобучить модель ИИ
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-4">
            <Users className="h-6 w-6 text-blue-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{systemStats.totalUsers}</h3>
          <p className="text-gray-600">Пользователей</p>
        </Card>

        <Card className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mx-auto mb-4">
            <BarChart3 className="h-6 w-6 text-green-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{systemStats.totalEssays}</h3>
          <p className="text-gray-600">Работ</p>
        </Card>

        <Card className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full mx-auto mb-4">
            <BarChart3 className="h-6 w-6 text-purple-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{systemStats.totalCourses}</h3>
          <p className="text-gray-600">Курсов</p>
        </Card>

        <Card className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-full mx-auto mb-4">
            <BarChart3 className="h-6 w-6 text-yellow-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            {systemStats.avgAiScore?.toFixed(1)}
          </h3>
          <p className="text-gray-600">Средняя оценка ИИ</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Статус работ">
          <div className="space-y-4">
            {Object.entries(systemStats.essaysByStatus).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <span className="text-gray-600 capitalize">
                  {status === 'pending' ? 'Ожидают проверки' :
                   status === 'checked_by_ai' ? 'Проверены ИИ' :
                   status === 'checked_by_teacher' ? 'Проверены преподавателем' :
                   'Завершены'}
                </span>
                <div className="flex items-center">
                  <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                    <div
                      className={`h-2 rounded-full ${
                        status === 'pending' ? 'bg-yellow-500' :
                        status === 'checked_by_ai' ? 'bg-blue-500' :
                        status === 'checked_by_teacher' ? 'bg-purple-500' :
                        'bg-green-500'
                      }`}
                      style={{ 
                        width: `${(count / systemStats.totalEssays) * 100}%` 
                      }}
                    />
                  </div>
                  <span className="font-medium w-12">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Последняя активность">
          <div className="space-y-4">
            {recentActivities.map((activity, index) => (
              <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    {activity.user === 'Система' ? (
                      <Settings className="h-4 w-4 text-primary-600" />
                    ) : (
                      <Users className="h-4 w-4 text-primary-600" />
                    )}
                  </div>
                </div>
                <div className="ml-3 flex-1">
                  <p className="text-sm font-medium text-gray-900">{activity.user}</p>
                  <p className="text-sm text-gray-600">{activity.action}</p>
                </div>
                <span className="text-sm text-gray-500">{activity.time}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Системные уведомления" className="mt-6">
        <div className="space-y-3">
          <div className="flex items-start p-4 bg-blue-50 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">Плановое обслуживание</h4>
              <p className="text-sm text-blue-700 mt-1">
                Запланировано техническое обслуживание на 15 января 2024 года с 02:00 до 04:00.
                Система может быть временно недоступна.
              </p>
            </div>
          </div>

          <div className="flex items-start p-4 bg-green-50 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-green-600 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-green-900">Стабильная работа</h4>
              <p className="text-sm text-green-700 mt-1">
                Все системы работают в штатном режиме. За последние 24 часа не было обнаружено ошибок.
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
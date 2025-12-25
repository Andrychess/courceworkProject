import { useState, useEffect } from 'react'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { DataLoader } from '../../components/common/DataLoader'
import { 
  Users, 
  FileText, 
  BookOpen, 
  BarChart3,
  TrendingUp,
  TrendingDown,
  Activity,
  Server,
  Database,
  Clock,
  Shield
} from 'lucide-react'
import { usersApi } from '../../api/users'
import { useApiCall } from '../../hooks/useApiCall'

export default function SystemStatistics() {
  const [stats, setStats] = useState<any>({})
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month' | 'year'>('week')
  const [isLoading, setIsLoading] = useState(true)
  
  const { call: loadStats } = useApiCall<any>()

  useEffect(() => {
    loadSystemStats()
  }, [timeRange])

  const loadSystemStats = async () => {
    setIsLoading(true)
    
    const result = await loadStats(
      () => usersApi.getSystemStats(),
      { errorMessage: 'Ошибка загрузки статистики системы' }
    )

    if (result) {
      setStats(result)
    }
    
    setIsLoading(false)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('ru-RU').format(num)
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">
          Статистика системы
        </h1>
        
        <div className="flex space-x-2">
          {(['day', 'week', 'month', 'year'] as const).map(range => (
            <Button
              key={range}
              variant={timeRange === range ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTimeRange(range)}
            >
              {range === 'day' && 'День'}
              {range === 'week' && 'Неделя'}
              {range === 'month' && 'Месяц'}
              {range === 'year' && 'Год'}
            </Button>
          ))}
        </div>
      </div>

      <DataLoader isLoading={isLoading}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="text-center p-6">
            <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-4">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900">
              {formatNumber(stats.total_users || 0)}
            </h3>
            <p className="text-gray-600">Пользователей</p>
            <div className="mt-2 flex items-center justify-center text-sm text-green-600">
              <TrendingUp className="h-4 w-4 mr-1" />
              +12% за неделю
            </div>
          </Card>

          <Card className="text-center p-6">
            <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mx-auto mb-4">
              <FileText className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900">
              {formatNumber(stats.total_essays || 0)}
            </h3>
            <p className="text-gray-600">Работ</p>
            <div className="mt-2 flex items-center justify-center text-sm text-green-600">
              <TrendingUp className="h-4 w-4 mr-1" />
              +8% за неделю
            </div>
          </Card>

          <Card className="text-center p-6">
            <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full mx-auto mb-4">
              <BookOpen className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900">
              {formatNumber(stats.total_courses || 0)}
            </h3>
            <p className="text-gray-600">Курсов</p>
            <div className="mt-2 flex items-center justify-center text-sm text-blue-600">
              <Activity className="h-4 w-4 mr-1" />
              {stats.active_courses || 0} активных
            </div>
          </Card>

          <Card className="text-center p-6">
            <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-full mx-auto mb-4">
              <Server className="h-6 w-6 text-yellow-600" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900">
              {stats.system_load || 'Нормальная'}
            </h3>
            <p className="text-gray-600">Нагрузка системы</p>
            <div className="mt-2 flex items-center justify-center text-sm text-green-600">
              <Shield className="h-4 w-4 mr-1" />
              Стабильная
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Статус работ
            </h3>
            <div className="space-y-4">
              {stats.essays_by_status && Object.entries(stats.essays_by_status).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <span className="text-gray-600 capitalize">
                    {status === 'pending' && 'Ожидают проверки'}
                    {status === 'checked_by_ai' && 'Проверены ИИ'}
                    {status === 'checked_by_teacher' && 'Проверены преподавателем'}
                    {status === 'completed' && 'Завершены'}
                  </span>
                  <div className="flex items-center">
                    <div className="w-48 bg-gray-200 rounded-full h-2 mr-3">
                      <div
                        className={`h-2 rounded-full ${
                          status === 'pending' ? 'bg-yellow-500' :
                          status === 'checked_by_ai' ? 'bg-blue-500' :
                          status === 'checked_by_teacher' ? 'bg-purple-500' :
                          'bg-green-500'
                        }`}
                        style={{
                          width: `${((count as number) / (stats.total_essays || 1)) * 100}%`
                        }}
                      />
                    </div>
                    <span className="font-medium w-12 text-right">
                      {formatNumber(count as number)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Средние оценки
            </h3>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">ИИ оценки</span>
                  <span className="font-medium">
                    {stats.avg_ai_score ? stats.avg_ai_score.toFixed(1) : '0'} баллов
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-500 h-3 rounded-full"
                    style={{
                      width: `${stats.avg_ai_score || 0}%`
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Оценки преподавателей</span>
                  <span className="font-medium">
                    {stats.avg_teacher_score ? stats.avg_teacher_score.toFixed(1) : '0'} баллов
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-green-500 h-3 rounded-full"
                    style={{
                      width: `${stats.avg_teacher_score || 0}%`
                    }}
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>

        <Card className="mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Быстрые действия
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg text-left transition-colors">
              <Database className="h-6 w-6 text-blue-600 mb-2" />
              <p className="font-medium text-blue-900">Резервное копирование</p>
              <p className="text-sm text-blue-700 mt-1">Создать backup системы</p>
            </button>
            
            <button className="p-4 bg-green-50 hover:bg-green-100 rounded-lg text-left transition-colors">
              <Shield className="h-6 w-6 text-green-600 mb-2" />
              <p className="font-medium text-green-900">Проверка безопасности</p>
              <p className="text-sm text-green-700 mt-1">Сканировать систему</p>
            </button>
            
            <button className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg text-left transition-colors">
              <Clock className="h-6 w-6 text-purple-600 mb-2" />
              <p className="font-medium text-purple-900">Логи системы</p>
              <p className="text-sm text-purple-700 mt-1">Просмотр последних действий</p>
            </button>
          </div>
        </Card>
      </DataLoader>
    </div>
  )
}
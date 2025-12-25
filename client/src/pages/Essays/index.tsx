import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Loader } from '../../components/common/Loader'
import { Plus, FileText, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { formatDate, getStatusColor, getStatusText } from '../../lib/utils'

interface Essay {
  id: number
  title: string
  course: string
  submittedDate: string
  status: 'pending' | 'checked_by_ai' | 'checked_by_teacher' | 'completed'
  score?: number
}

export default function Essays() {
  const [essays, setEssays] = useState<Essay[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    // Имитация загрузки данных
    setTimeout(() => {
      setEssays([
        {
          id: 1,
          title: 'Эссе о структурах данных',
          course: 'Введение в программирование',
          submittedDate: '2024-01-10',
          status: 'completed',
          score: 85,
        },
        {
          id: 2,
          title: 'Анализ алгоритмов сортировки',
          course: 'Алгоритмы и структуры данных',
          submittedDate: '2024-01-12',
          status: 'checked_by_teacher',
          score: 78,
        },
        {
          id: 3,
          title: 'Проектирование схемы БД',
          course: 'Базы данных',
          submittedDate: '2024-01-14',
          status: 'checked_by_ai',
          score: 92,
        },
        {
          id: 4,
          title: 'История программирования',
          course: 'Введение в программирование',
          submittedDate: '2024-01-15',
          status: 'pending',
        },
      ])
      setIsLoading(false)
    }, 1000)
  }, [])

  const filteredEssays = filter === 'all' 
    ? essays 
    : essays.filter(essay => essay.status === filter)

  if (isLoading) {
    return <Loader fullScreen />
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Мои работы</h1>
        <Link to="/essays/create">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Новая работа
          </Button>
        </Link>
      </div>

      <div className="mb-6">
        <div className="flex space-x-2">
          {['all', 'pending', 'checked_by_ai', 'checked_by_teacher', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium ${
                filter === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {status === 'all' ? 'Все' : getStatusText(status)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filteredEssays.map((essay) => (
          <Card key={essay.id} className="hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <FileText className="h-5 w-5 text-gray-400 mr-2" />
                  <h3 className="text-lg font-semibold text-gray-900">{essay.title}</h3>
                </div>
                <p className="text-gray-600 text-sm mb-2">{essay.course}</p>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    {formatDate(essay.submittedDate)}
                  </span>
                </div>
              </div>
              
              <div className="flex flex-col items-end space-y-2">
                <span className={`badge ${getStatusColor(essay.status)}`}>
                  {getStatusText(essay.status)}
                </span>
                {essay.score !== undefined && (
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">{essay.score}</div>
                    <div className="text-sm text-gray-500">из 100 баллов</div>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4 flex justify-end space-x-2">
              <Button variant="secondary" size="sm">
                <AlertCircle className="h-4 w-4 mr-2" />
                Просмотреть замечания
              </Button>
              <Button size="sm">
                <CheckCircle className="h-4 w-4 mr-2" />
                Подробнее
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {filteredEssays.length === 0 && (
        <Card className="text-center py-12">
          <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Работы не найдены</h3>
          <p className="text-gray-600 mb-4">
            {filter === 'all' 
              ? 'У вас пока нет работ. Создайте первую работу!'
              : `У вас нет работ со статусом "${getStatusText(filter)}"`}
          </p>
          {filter !== 'all' && (
            <Button variant="secondary" onClick={() => setFilter('all')}>
              Показать все работы
            </Button>
          )}
        </Card>
      )}
    </div>
  )
}
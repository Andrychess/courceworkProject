// src/components/analysis/AnalysisHistory.tsx
import { useState, useEffect } from 'react'
import { Card } from '../common/Card'
import { Button } from '../common/Button'
import { Eye, FileText, Calendar, User, Award, AlertCircle, Trash2 } from 'lucide-react'

// Определение интерфейса для проанализированного эссе
interface AnalyzedEssay {
  id: number  // Изменено с string на number
  title: string
  content: string
  score?: number
  timestamp: string
  status: 'analyzed' | 'saved'
  wordCount: number
}

interface AnalysisHistoryProps {
  onSelectEssay: (essayId: number, content: string) => void
  limit?: number
}

// Простая реализация хранилища истории (замените на свою real имплементацию)
const historyStorage = {
  getHistory: (): AnalyzedEssay[] => {
    try {
      const history = localStorage.getItem('analysisHistory')
      return history ? JSON.parse(history) : []
    } catch {
      return []
    }
  },
  deleteEssay: (id: number) => {
    try {
      const history = historyStorage.getHistory()
      const updated = history.filter(essay => essay.id !== id)
      localStorage.setItem('analysisHistory', JSON.stringify(updated))
      
      // Триггер события для обновления UI
      window.dispatchEvent(new Event('storage'))
    } catch (error) {
      console.error('Error deleting essay from history:', error)
    }
  },
  clearHistory: () => {
    localStorage.removeItem('analysisHistory')
    window.dispatchEvent(new Event('storage'))
  }
}

export function AnalysisHistory({ onSelectEssay, limit = 10 }: AnalysisHistoryProps) {
  const [essays, setEssays] = useState<AnalyzedEssay[]>([])
  const [selectedType, setSelectedType] = useState<'all' | 'analyzed' | 'saved'>('all')
  const [refreshKey, setRefreshKey] = useState(0) // Для принудительного обновления

  // Слушатель для обновления истории
  useEffect(() => {
    const handleStorageChange = () => {
      loadHistory()
    }
    
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('essayAnalyzed', handleStorageChange)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('essayAnalyzed', handleStorageChange)
    }
  }, [])

  useEffect(() => {
    loadHistory()
  }, [selectedType, refreshKey])

  const loadHistory = () => {
    let allEssays = historyStorage.getHistory()
    
    // Фильтрация по типу
    if (selectedType === 'analyzed') {
      allEssays = allEssays.filter(e => e.status === 'analyzed')
    } else if (selectedType === 'saved') {
      allEssays = allEssays.filter(e => e.status === 'saved')
    }
    
    // Ограничение по количеству
    const limitedEssays = allEssays.slice(0, limit)
    
    console.log('📚 Загружено из истории:', limitedEssays.length, 'эссе')
    setEssays(limitedEssays)
  }

  const handleDeleteEssay = (id: number, e: React.MouseEvent) => {
    e.stopPropagation()
    if (window.confirm('Удалить этот анализ из истории?')) {
      historyStorage.deleteEssay(id)
      setRefreshKey(prev => prev + 1) // Обновляем список
    }
  }

  const handleClearHistory = () => {
    if (window.confirm('Очистить всю историю анализов?')) {
      historyStorage.clearHistory()
      setEssays([])
    }
  }

  // Обновите render функцию для отображения сохраненных эссе
  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string, text: string }> = {
      analyzed: { color: 'bg-blue-100 text-blue-800', text: 'Проанализировано' },
      saved: { color: 'bg-green-100 text-green-800', text: 'Сохранено' }
    }
    
    const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-800', text: status }
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.text}
      </span>
    )
  }

  return (
    <Card title="История анализов">
      <div className="space-y-4">
        {/* Фильтры и действия */}
        <div className="flex justify-between items-center">
          <div className="flex space-x-2">
            <Button
              size="sm"
              variant={selectedType === 'all' ? 'primary' : 'secondary'}
              onClick={() => setSelectedType('all')}
            >
              Все
            </Button>
            <Button
              size="sm"
              variant={selectedType === 'analyzed' ? 'primary' : 'secondary'}
              onClick={() => setSelectedType('analyzed')}
            >
              Проанализированные
            </Button>
            <Button
              size="sm"
              variant={selectedType === 'saved' ? 'primary' : 'secondary'}
              onClick={() => setSelectedType('saved')}
            >
              Сохраненные
            </Button>
          </div>
          
          {essays.length > 0 && (
            <Button
              size="sm"
              variant="danger"
              onClick={handleClearHistory}
            >
              Очистить историю
            </Button>
          )}
        </div>

        {/* Список работ */}
        {essays.length === 0 ? (
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">История анализов пуста</p>
            <p className="text-sm text-gray-500 mt-2">
              Проанализируйте текст, и он появится здесь
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {essays.map((essay) => (
              <div
                key={essay.id}
                className="p-3 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 cursor-pointer transition-colors group"
                onClick={() => onSelectEssay(essay.id, essay.content)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <FileText className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                      <h4 className="font-medium text-gray-900 truncate">
                        {essay.title}
                      </h4>
                    </div>

                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                      <div className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        {new Date(essay.timestamp).toLocaleString()}
                      </div>
                      <div className="flex items-center">
                        <User className="h-3 w-3 mr-1" />
                        {essay.wordCount} слов
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      {getStatusBadge(essay.status)}
                      
                      {essay.score && (
                        <div className="flex items-center text-sm">
                          <Award className="h-3 w-3 mr-1" />
                          <span className="font-medium">
                            {essay.score.toFixed(1)}
                          </span>
                          <span className="text-gray-500 ml-1">баллов</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex space-x-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={(e) => {
                        e.stopPropagation()
                        onSelectEssay(essay.id, essay.content)
                      }}
                      title="Просмотреть"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={(e) => handleDeleteEssay(essay.id, e)}
                      title="Удалить"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}
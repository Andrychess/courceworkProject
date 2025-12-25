import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Card } from '../../components/common/Card'
import { DataLoader } from '../../components/common/DataLoader'
import { essaysApi } from '../../api/essays'
import { formatDate } from '../../lib/utils'
import { FileText, CheckCircle, Award, AlertCircle } from 'lucide-react'
import type { Course, User, Essay } from '../../types'

interface StudentEssay extends Essay {
  ai_score?: number
  teacher_score?: number
  feedback?: string
  assignment_name: string
  course_name: string
}

export default function StudentResults() {
  const { user } = useAuth()
  const [essays, setEssays] = useState<StudentEssay[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedEssay, setSelectedEssay] = useState<StudentEssay | null>(null)

  useEffect(() => {
    loadStudentEssays()
  }, [])

  const loadStudentEssays = async () => {
    if (!user?.id) return
    
    setIsLoading(true)
    try {
      const data = await essaysApi.getEssays({ 
        author_id: user.id,
        limit: 50 
      })
      setEssays(data)
    } catch (error) {
      console.error('Error loading essays:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getScoreColor = (score?: number) => {
    if (!score) return 'text-gray-500'
    if (score >= 90) return 'text-green-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">
        Результаты моих работ
      </h1>

      <DataLoader
        isLoading={isLoading}
        isEmpty={essays.length === 0}
        emptyMessage="У вас еще нет проверенных работ"
      >
        <div className="grid grid-cols-1 gap-6">
          {essays.map((essay) => (
            <Card 
              key={essay.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedEssay(essay)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <FileText className="h-5 w-5 text-gray-400 mr-2" />
                    <h3 className="text-lg font-semibold text-gray-900">
                      {essay.title}
                    </h3>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    <div>
                      <p className="text-sm text-gray-600">Оценка ИИ:</p>
                      <p className={`text-xl font-bold ${getScoreColor(essay.ai_score)}`}>
                        {essay.ai_score || 'Не проверено'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Оценка преподавателя:</p>
                      <p className={`text-xl font-bold ${getScoreColor(essay.teacher_score)}`}>
                        {essay.teacher_score || 'Не проверено'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Статус:</p>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        essay.status === 'completed' ? 'bg-green-100 text-green-800' :
                        essay.status === 'checked_by_teacher' ? 'bg-blue-100 text-blue-800' :
                        essay.status === 'checked_by_ai' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {essay.status === 'completed' ? 'Завершено' :
                         essay.status === 'checked_by_teacher' ? 'Проверено преподавателем' :
                         essay.status === 'checked_by_ai' ? 'Проверено ИИ' : 'Ожидает проверки'}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Отправлено:</p>
                      <p className="text-sm font-medium">
                        {formatDate(essay.submitted_at)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </DataLoader>

      {/* Модальное окно с деталями */}
      {selectedEssay && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {selectedEssay.title}
                </h2>
                <p className="text-gray-600 mt-2">
                  {selectedEssay.assignment_name} • {selectedEssay.course_name}
                </p>
              </div>
              <button
                onClick={() => setSelectedEssay(null)}
                className="text-gray-400 hover:text-gray-500"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <Card>
                <h3 className="font-bold text-gray-900 mb-4">Оценки</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600">Оценка ИИ:</p>
                    <p className={`text-2xl font-bold ${getScoreColor(selectedEssay.ai_score)}`}>
                      {selectedEssay.ai_score || 'Не проверено'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Оценка преподавателя:</p>
                    <p className={`text-2xl font-bold ${getScoreColor(selectedEssay.teacher_score)}`}>
                      {selectedEssay.teacher_score || 'Не проверено'}
                    </p>
                  </div>
                </div>
              </Card>

              <Card>
                <h3 className="font-bold text-gray-900 mb-4">Детали проверки</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600">Статус:</p>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      selectedEssay.status === 'completed' ? 'bg-green-100 text-green-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {selectedEssay.status === 'completed' ? 'Завершено' : 'В процессе'}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Количество слов:</p>
                    <p className="font-medium">{selectedEssay.word_count}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Дата отправки:</p>
                    <p className="font-medium">{formatDate(selectedEssay.submitted_at)}</p>
                  </div>
                </div>
              </Card>
            </div>

            {selectedEssay.feedback && (
              <Card>
                <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                  <AlertCircle className="h-5 w-5 mr-2" />
                  Комментарии преподавателя
                </h3>
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <p className="text-gray-700">{selectedEssay.feedback}</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
import { useState, useEffect } from 'react'
import { Card } from '../common/Card'
import { Button } from '../common/Button'
import { Textarea } from '../common/Textarea'
import { Input } from '../common/Input'
import { DataLoader } from '../common/DataLoader'
import { Eye } from "lucide-react";
import {  
  FileText, 
  CheckCircle, 
  XCircle, 
  Award,
  AlertCircle
} from 'lucide-react'
import { essaysApi } from '../../api/essays'
import { useApiCall } from '../../hooks/useApiCall'
import toast from 'react-hot-toast'
import { formatDate } from '../../lib/utils'

interface TeacherAssignmentReviewProps {
  assignmentId: number
  courseId?: number
}

export function TeacherAssignmentReview({ assignmentId, courseId }: TeacherAssignmentReviewProps) {
  const [essays, setEssays] = useState<any[]>([])
  const [selectedEssay, setSelectedEssay] = useState<any>(null)
  const [reviewData, setReviewData] = useState({
    score: '',
    feedback: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const { call: loadEssays, isLoading, error } = useApiCall<any[]>()

  useEffect(() => {
    loadAssignmentEssays()
  }, [assignmentId, courseId])

  const loadAssignmentEssays = async () => {
    const params: any = {
      id_assignment: assignmentId,
      limit: 50
    }

    if (courseId) {
      params.course_id = courseId
    }

    const result = await loadEssays(
      () => essaysApi.getEssaysForReview(params),
      { errorMessage: 'Ошибка загрузки работ' }
    )

    if (result) {
      setEssays(result)
    }
  }

  const handleStartReview = (essay: any) => {
    setSelectedEssay(essay)
    setReviewData({
      score: essay.latest_revision?.teacher_score?.toString() || '',
      feedback: essay.latest_revision?.feedback_text || ''
    })
  }

  const handleSubmitReview = async () => {
    if (!selectedEssay) return

    if (!reviewData.score || isNaN(parseFloat(reviewData.score))) {
      toast.error('Введите корректную оценку')
      return
    }

    const score = parseFloat(reviewData.score)
    const maxScore = selectedEssay.assignment?.max_score || 100

    if (score < 0 || score > maxScore) {
      toast.error(`Оценка должна быть от 0 до ${maxScore}`)
      return
    }

    setIsSubmitting(true)

    try {
      await essaysApi.reviewEssay(selectedEssay.id, {
        point_teacher: score,
        feedback_text: reviewData.feedback
      })

      toast.success('Оценка сохранена')
      loadAssignmentEssays()
      setSelectedEssay(null)
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Ошибка сохранения оценки')
    } finally {
      setIsSubmitting(false)
    }
  }

  const quickFeedbacks = [
    'Хорошая работа, но можно улучшить структуру',
    'Отличная работа! Все требования выполнены',
    'Нужно поработать над орфографией и пунктуацией',
    'Интересные идеи, но недостаточно аргументов',
    'Хорошая структура, но можно добавить больше примеров'
  ]

  const getStatusBadge = (essay: any) => {
    if (essay.latest_revision?.teacher_score !== undefined) {
      return (
        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
          Проверено
        </span>
      )
    } else if (essay.latest_revision?.ai_score !== undefined) {
      return (
        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
          Проверено ИИ
        </span>
      )
    } else {
      return (
        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
          Ожидает проверки
        </span>
      )
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Список работ */}
      <div className="lg:col-span-2">
        <Card>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-gray-900">Работы для проверки</h3>
            <div className="flex items-center space-x-2">
              <Button variant="secondary" size="sm" onClick={loadAssignmentEssays}>
                Обновить
              </Button>
            </div>
          </div>

          <DataLoader
            isLoading={isLoading}
            error={error}
            isEmpty={essays.length === 0}
            emptyMessage="Нет работ для проверки"
          >
            <div className="space-y-4">
              {essays.map((essay) => (
                <div
                  key={essay.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedEssay?.id === essay.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleStartReview(essay)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <FileText className="h-5 w-5 text-gray-400 mr-2" />
                        <h4 className="font-medium text-gray-900">{essay.title}</h4>
                        <div className="ml-3">{getStatusBadge(essay)}</div>
                      </div>
                      
                      <div className="text-sm text-gray-600 mb-2">
                        Студент: {essay.author?.name || 'Неизвестно'}
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>Слов: {essay.word_count || 0}</span>
                        <span>Отправлено: {formatDate(essay.submitted_at)}</span>
                      </div>

                      {essay.latest_revision?.teacher_score !== undefined && (
                        <div className="mt-2 flex items-center">
                          <Award className="h-4 w-4 text-green-600 mr-1" />
                          <span className="font-medium text-green-600">
                            Оценка: {essay.latest_revision.teacher_score}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="ml-4">
                      <Button size="sm" variant="secondary">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </DataLoader>
        </Card>
      </div>

      {/* Панель проверки */}
      <div>
        <Card>
          {selectedEssay ? (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Проверка работы
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Оценка (макс. {selectedEssay.assignment?.max_score || 100} баллов)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    max={selectedEssay.assignment?.max_score || 100}
                    value={reviewData.score}
                    onChange={(e) => setReviewData({ ...reviewData, score: e.target.value })}
                    placeholder="Введите оценку"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Комментарии
                    </label>
                    <div className="flex space-x-2">
                      <button
                        type="button"
                        onClick={() => setReviewData({
                          ...reviewData,
                          feedback: reviewData.feedback + '\n✓ Сильные стороны: '
                        })}
                        className="flex items-center text-sm text-green-600 hover:text-green-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Сильные
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewData({
                          ...reviewData,
                          feedback: reviewData.feedback + '\n✗ Улучшения: '
                        })}
                        className="flex items-center text-sm text-red-600 hover:text-red-700"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Улучшения
                      </button>
                    </div>
                  </div>
                  
                  <Textarea
                    value={reviewData.feedback}
                    onChange={(e) => setReviewData({ ...reviewData, feedback: e.target.value })}
                    rows={8}
                    placeholder="Опишите сильные стороны работы и дайте рекомендации..."
                  />
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Быстрые комментарии:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {quickFeedbacks.map((text, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setReviewData({
                          ...reviewData,
                          feedback: reviewData.feedback + '\n' + text
                        })}
                        className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md"
                      >
                        {text}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-3 pt-4 border-t border-gray-200">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setSelectedEssay(null)}
                    disabled={isSubmitting}
                  >
                    Отмена
                  </Button>
                  <Button
                    onClick={handleSubmitReview}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Сохранение...' : 'Сохранить оценку'}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Выберите работу для проверки</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
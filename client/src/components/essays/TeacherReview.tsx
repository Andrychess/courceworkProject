import { useState } from 'react'
import { Card } from '../common/Card'
import { Button } from '../common/Button'
import { Textarea } from '../common/Textarea'
import { Input } from '../common/Input'
import { Loader } from '../common/Loader'
import { CheckCircle, XCircle, MessageSquare } from 'lucide-react'

interface TeacherReviewProps {
  essayId: number
  assignmentMaxScore: number
  onReviewComplete: () => void
}

export function TeacherReview({ 
  essayId, 
  assignmentMaxScore,
  onReviewComplete 
}: TeacherReviewProps) {
  const [score, setScore] = useState('')
  const [feedback, setFeedback] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!score || parseInt(score) > assignmentMaxScore || parseInt(score) < 0) {
      alert(`Введите корректную оценку (0-${assignmentMaxScore})`)
      return
    }

    setIsSubmitting(true)
    try {
      // Здесь будет вызов API для сохранения оценки
      console.log('Submitting review:', { essayId, score, feedback })
      
      // Имитация API запроса
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      alert('Оценка сохранена!')
      onReviewComplete()
    } catch (error) {
      console.error('Error saving review:', error)
      alert('Ошибка при сохранении оценки')
    } finally {
      setIsSubmitting(false)
    }
  }

  const quickFeedback = [
    'Хорошая работа, но можно улучшить структуру',
    'Отличная работа! Все требования выполнены',
    'Нужно поработать над орфографией и пунктуацией',
    'Интересные идеи, но недостаточно аргументов',
    'Хорошая структура, но можно добавить больше примеров'
  ]

  return (
    <Card title="Проверка работы">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Оценка (макс. {assignmentMaxScore} баллов)
          </label>
          <Input
            type="number"
            min="0"
            max={assignmentMaxScore}
            value={score}
            onChange={(e) => setScore(e.target.value)}
            placeholder="Введите оценку"
            required
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Комментарии и рекомендации
            </label>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setFeedback(prev => prev + '\n✓ Сильные стороны: ')}
                className="flex items-center text-sm text-green-600 hover:text-green-700"
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                Сильные стороны
              </button>
              <button
                type="button"
                onClick={() => setFeedback(prev => prev + '\n✗ Над чем поработать: ')}
                className="flex items-center text-sm text-red-600 hover:text-red-700"
              >
                <XCircle className="h-4 w-4 mr-1" />
                Улучшения
              </button>
            </div>
          </div>
          
          <Textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={6}
            placeholder="Опишите сильные стороны работы и дайте рекомендации по улучшению..."
          />
        </div>

        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">
            Быстрые комментарии:
          </p>
          <div className="flex flex-wrap gap-2">
            {quickFeedback.map((text, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setFeedback(prev => prev + '\n' + text)}
                className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors"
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
            onClick={() => {
              setScore('')
              setFeedback('')
            }}
            disabled={isSubmitting}
          >
            Очистить
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader size="sm" />
                <span className="ml-2">Сохранение...</span>
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Сохранить оценку
              </>
            )}
          </Button>
        </div>
      </form>
    </Card>
  )
}
import { useState, useEffect } from 'react'
import { Card } from '../common/Card'
import { Button } from '../common/Button'
import { DataLoader } from '../common/DataLoader'
import { FileText, CheckCircle, Clock, AlertCircle, Eye, Download } from 'lucide-react'
import { essaysApi } from '../../api/essays'
import { useApiCall } from '../../hooks/useApiCall'
import { formatDate, getStatusText, getStatusColor } from '../../lib/utils'
import { Link } from 'react-router-dom'

interface StudentEssayListProps {
  studentId: number
  assignmentId?: number
  limit?: number
}

export function StudentEssayList({ studentId, assignmentId, limit }: StudentEssayListProps) {
  const [essays, setEssays] = useState<any[]>([])
  const { call: loadEssays, isLoading, error } = useApiCall<any[]>()

  useEffect(() => {
    loadStudentEssays()
  }, [studentId, assignmentId])

  const loadStudentEssays = async () => {
    const params: any = {
      id_user: studentId,
      limit: limit || 10
    }
    
    if (assignmentId) {
      params.id_assignment = assignmentId
    }

    const result = await loadEssays(
      () => essaysApi.getEssays(params),
      { errorMessage: 'Ошибка загрузки работ' }
    )

    if (result) {
      setEssays(result)
    }
  }

  const getScoreDisplay = (essay: any) => {
    if (essay.latest_revision?.teacher_score !== undefined) {
      return (
        <div className="text-right">
          <div className="text-2xl font-bold text-green-600">
            {essay.latest_revision.teacher_score}
          </div>
          <div className="text-sm text-gray-500">оценка</div>
        </div>
      )
    } else if (essay.latest_revision?.ai_score !== undefined) {
      return (
        <div className="text-right">
          <div className="text-2xl font-bold text-blue-600">
            {essay.latest_revision.ai_score}
          </div>
          <div className="text-sm text-gray-500">ИИ оценка</div>
        </div>
      )
    }
    return null
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium text-gray-900">Мои работы</h3>
        {!assignmentId && (
          <Link to="/essays/create">
            <Button size="sm">
              <FileText className="h-4 w-4 mr-2" />
              Новая работа
            </Button>
          </Link>
        )}
      </div>

      <DataLoader
        isLoading={isLoading}
        error={error}
        isEmpty={essays.length === 0}
        emptyMessage="У вас пока нет работ"
      >
        <div className="space-y-4">
          {essays.map((essay) => (
            <Card key={essay.id} className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <FileText className="h-5 w-5 text-gray-400 mr-2" />
                    <h4 className="text-lg font-semibold text-gray-900">
                      {essay.title}
                    </h4>
                  </div>
                  
                  {essay.assignment && (
                    <p className="text-sm text-gray-600 mb-1">
                      Задание: <span className="font-medium">{essay.assignment.name}</span>
                    </p>
                  )}
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      Отправлено: {formatDate(essay.submitted_at)}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(essay.status)}`}>
                      {getStatusText(essay.status)}
                    </span>
                    {essay.word_count && (
                      <span>{essay.word_count} слов</span>
                    )}
                  </div>

                  {essay.latest_revision?.feedback_text && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800 line-clamp-2">
                        {essay.latest_revision.feedback_text}
                      </p>
                    </div>
                  )}
                </div>

                {getScoreDisplay(essay)}
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    {essay.file_path && (
                      <Button variant="secondary" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Скачать файл
                      </Button>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    <Link to={`/essays/${essay.id}`}>
                      <Button variant="secondary" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        Подробнее
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </DataLoader>
    </div>
  )
}
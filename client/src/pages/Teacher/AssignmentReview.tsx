import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { DataLoader } from '../../components/common/DataLoader'
import { TeacherAssignmentReview } from '../../components/assignments/TeacherAssignmentReview'
import { 
  ArrowLeft,
  Download,
  FileText
} from 'lucide-react'
import { assignmentsApi } from '../../api/assignments'
import { useApiCall } from '../../hooks/useApiCall'
import { Link } from 'react-router-dom'

export default function AssignmentReview() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const [assignment, setAssignment] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  const { call: loadAssignment } = useApiCall<any>()

  useEffect(() => {
    if (id) {
      loadAssignmentData()
    }
  }, [id])

  const loadAssignmentData = async () => {
    setIsLoading(true)
    
    const result = await loadAssignment(
      () => assignmentsApi.getAssignment(parseInt(id!)),
      { errorMessage: 'Ошибка загрузки задания' }
    )

    if (result) {
      setAssignment(result)
    }
    
    setIsLoading(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Link to="/teacher/review" className="mr-4 p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Проверка работ
            </h1>
            {assignment && (
              <p className="text-gray-600 mt-1">
                Задание: {assignment.name}
              </p>
            )}
          </div>
        </div>

        <Button variant="secondary">
          <Download className="h-4 w-4 mr-2" />
          Экспорт оценок
        </Button>
      </div>

      <DataLoader
        isLoading={isLoading}
        isEmpty={!assignment}
        emptyMessage="Задание не найдено"
      >
        {assignment && (
          <TeacherAssignmentReview 
            assignmentId={assignment.id}
            courseId={assignment.course_id}
          />
        )}
      </DataLoader>
    </div>
  )
}
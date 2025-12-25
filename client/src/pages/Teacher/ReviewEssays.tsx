import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Select } from '../../components/common/Select'
import { DataLoader } from '../../components/common/DataLoader'
import { TeacherAssignmentReview } from '../../components/assignments/TeacherAssignmentReview'
import { 
  Filter, 
  Search, 
  FileText, 
  Download,
  CheckCircle,
  Clock
} from 'lucide-react'
import { coursesApi } from '../../api/courses'
import { assignmentsApi } from '../../api/assignments'
import { useApiCall } from '../../hooks/useApiCall'

export default function ReviewEssays() {
  const { user } = useAuth()
  const [courses, setCourses] = useState<any[]>([])
  const [assignments, setAssignments] = useState<any[]>([])
  const [selectedCourse, setSelectedCourse] = useState<string>('')
  const [selectedAssignment, setSelectedAssignment] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)

  const { call: loadTeacherCourses } = useApiCall<any[]>()

  useEffect(() => {
    if (user?.role_user === 'teacher' || user?.role_user === 'admin') {
      loadTeacherData()
    }
  }, [user])

  const loadTeacherData = async () => {
    setIsLoading(true)
    
    const coursesResult = await loadTeacherCourses(
      () => coursesApi.getCourses({ teacher_course: user?.id_user }),
      { errorMessage: 'Ошибка загрузки курсов' }
    )

    if (coursesResult) {
      setCourses(coursesResult)
      
      // Загружаем задания для первого курса
      if (coursesResult.length > 0) {
        await loadCourseAssignments(coursesResult[0].id)
        setSelectedCourse(coursesResult[0].id.toString())
      }
    }
    
    setIsLoading(false)
  }

  const loadCourseAssignments = async (courseId: number) => {
    try {
      const assignmentsData = await assignmentsApi.getAssignments({
        id_course: courseId
      })
      setAssignments(assignmentsData)
      
      if (assignmentsData.length > 0) {
        setSelectedAssignment(assignmentsData[0].id_assignment.toString())
      }
    } catch (error) {
      console.error('Error loading assignments:', error)
    }
  }

  const handleCourseChange = async (courseId: string) => {
    setSelectedCourse(courseId)
    await loadCourseAssignments(parseInt(courseId))
  }

  const getAssignmentStats = (assignment: any) => {
    // В реальном приложении здесь будет запрос к API для получения статистики
    return {
      total: 24,
      reviewed: 18,
      pending: 6,
      avgScore: 78.5
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Проверка работ студентов
          </h1>
          <p className="text-gray-600 mt-1">
            Проверяйте и оценивайте работы ваших студентов
          </p>
        </div>
      </div>

      {/* Фильтры */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Курс
            </label>
            <Select
              value={selectedCourse}
              onChange={(e) => handleCourseChange(e.target.value)}
              options={courses.map(course => ({
                value: course.id.toString(),
                label: `${course.code} - ${course.name}`
              }))}
              disabled={courses.length === 0}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Задание
            </label>
            <Select
              value={selectedAssignment}
              onChange={(e) => setSelectedAssignment(e.target.value)}
              options={assignments.map(assignment => ({
                value: assignment.id.toString(),
                label: assignment.name
              }))}
              disabled={assignments.length === 0}
            />
          </div>

          <div className="flex items-end">
            <Button
              onClick={() => {
                // Экспорт оценок
                console.log('Export grades')
              }}
              variant="secondary"
            >
              <Download className="h-4 w-4 mr-2" />
              Экспорт оценок
            </Button>
          </div>
        </div>
      </Card>

      <DataLoader
        isLoading={isLoading}
        isEmpty={courses.length === 0}
        emptyMessage="У вас нет курсов для проверки"
      >
        {selectedCourse && selectedAssignment && (
          <>
            {/* Статистика по заданию */}
            {assignments.find(a => a.id.toString() === selectedAssignment) && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <Card className="text-center p-4">
                  <div className="text-2xl font-bold text-gray-900">
                    {getAssignmentStats(null).total}
                  </div>
                  <div className="text-sm text-gray-600">Всего работ</div>
                </Card>
                <Card className="text-center p-4">
                  <div className="text-2xl font-bold text-green-600">
                    {getAssignmentStats(null).reviewed}
                  </div>
                  <div className="text-sm text-gray-600">Проверено</div>
                </Card>
                <Card className="text-center p-4">
                  <div className="text-2xl font-bold text-yellow-600">
                    {getAssignmentStats(null).pending}
                  </div>
                  <div className="text-sm text-gray-600">Ожидают проверки</div>
                </Card>
                <Card className="text-center p-4">
                  <div className="text-2xl font-bold text-blue-600">
                    {getAssignmentStats(null).avgScore.toFixed(1)}
                  </div>
                  <div className="text-sm text-gray-600">Средний балл</div>
                </Card>
              </div>
            )}

            {/* Компонент проверки */}
            <TeacherAssignmentReview 
              assignmentId={parseInt(selectedAssignment)}
              courseId={parseInt(selectedCourse)}
            />
          </>
        )}
      </DataLoader>
    </div>
  )
}
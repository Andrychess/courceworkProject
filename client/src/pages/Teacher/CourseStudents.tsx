import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { DataLoader } from '../../components/common/DataLoader'
import { 
  Users, 
  UserPlus, 
  Mail, 
  Trash2,
  Search,
  ArrowLeft
} from 'lucide-react' // Убрали BookOpen, т.к. не используется
import { coursesApi } from '../../api/courses'
import { usersApi } from '../../api/users'
import { useApiCall } from '../../hooks/useApiCall'
import toast from 'react-hot-toast'

export default function CourseStudents() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth() // Исправил: добавил деструктуризацию
  const [course, setCourse] = useState<any>(null)
  const [students, setStudents] = useState<any[]>([])
  const [allStudents, setAllStudents] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  const { call: loadData } = useApiCall<any>()

  useEffect(() => {
    if (id) {
      loadCourseData()
    }
  }, [id])

  const loadCourseData = async () => {
    setIsLoading(true)
    
    try {
      // Загружаем данные курса
      const courseData = await coursesApi.getCourse(parseInt(id!))
      setCourse(courseData)

      // Загружаем студентов курса
      const courseStudents = await coursesApi.getCourseStudents(parseInt(id!))
      setStudents(courseStudents)

      // Загружаем всех студентов системы
      const allUsers = await usersApi.getUsers({ role: 'student' })
      setAllStudents(allUsers.filter(user => 
        !courseStudents.some(s => s.id_user === user.id_user)
      ))

    } catch (error) {
      toast.error('Ошибка загрузки данных курса')
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddStudent = async (studentId: number) => {
    try {
      await coursesApi.addStudentToCourse(parseInt(id!), studentId)
      toast.success('Студент добавлен на курс')
      loadCourseData()
    } catch (error) {
      toast.error('Ошибка добавления студента')
    }
  }

  const handleRemoveStudent = async (studentId: number, studentName: string) => {
    if (!window.confirm(`Удалить студента "${studentName}" с курса?`)) {
      return
    }

    try {
      await coursesApi.removeStudentFromCourse(parseInt(id!), studentId)
      toast.success('Студент удален с курса')
      loadCourseData()
    } catch (error) {
      toast.error('Ошибка удаления студента')
    }
  }

  const filteredStudents = allStudents.filter(student =>
    student.name_user.toLowerCase().includes(search.toLowerCase()) ||
    student.email_user.toLowerCase().includes(search.toLowerCase()) ||
    student.group_user?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <button
            onClick={() => navigate(-1)}
            className="mr-4 p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Управление студентами курса
            </h1>
            {course && (
              <p className="text-gray-600 mt-1">
                {course.code} - {course.name}
              </p>
            )}
          </div>
        </div>
      </div>

      <DataLoader
        isLoading={isLoading}
        isEmpty={!course}
        emptyMessage="Курс не найден"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Студенты на курсе */}
          <Card>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Студенты на курсе ({students.length})
            </h3>
            
            <div className="space-y-3">
              {students.map(student => (
                <div key={student.id_user} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <Users className="h-5 w-5 text-primary-600" />
                    </div>
                    <div className="ml-3">
                      <p className="font-medium">{student.name_user}</p>
                      <div className="flex items-center space-x-3 text-sm text-gray-500">
                        <span className="flex items-center">
                          <Mail className="h-3 w-3 mr-1" />
                          {student.email_user}
                        </span>
                        {student.group_user && (
                          <span>{student.group_user}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleRemoveStudent(student.id_user, student.name_user)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-md transition-colors"
                    title="Удалить с курса"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              
              {students.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Users className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>На курсе пока нет студентов</p>
                </div>
              )}
            </div>
          </Card>

          {/* Добавить студентов */}
          <Card>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Добавить студентов
            </h3>
            
            <div className="mb-4">
              <div className="flex items-center">
                <Search className="h-5 w-5 text-gray-400 mr-2" />
                <Input
                  placeholder="Поиск студентов..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredStudents.map(student => (
                <div key={student.id_user} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium">{student.name_user}</p>
                    <div className="text-sm text-gray-500">
                      {student.email_user}
                      {student.group_user && ` • ${student.group_user}`}
                    </div>
                  </div>
                  
                  <Button
                    size="sm"
                    onClick={() => handleAddStudent(student.id_user)}
                  >
                    <UserPlus className="h-4 w-4 mr-2" />
                    Добавить
                  </Button>
                </div>
              ))}
              
              {filteredStudents.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <p>Студенты не найдены</p>
                  <p className="text-sm mt-1">
                    {search ? 'Попробуйте другой поисковый запрос' : 'Все студенты уже добавлены на курс'}
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </DataLoader>
    </div>
  )
}
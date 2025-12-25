import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Modal } from '../../components/common/Modal'
import { Input } from '../../components/common/Input'
import { Textarea } from '../../components/common/Textarea'
import { Select } from '../../components/common/Select'
import { Loader } from '../../components/common/Loader'
import { 
  BookOpen, 
  Users, 
  Plus, 
  UserPlus,
  Trash2,
  Search
} from 'lucide-react'
import { coursesApi } from '../../api/courses'
import { usersApi } from '../../api/users'
import { useApiCall } from '../../hooks/useApiCall'
import toast from 'react-hot-toast'

export default function TeacherCourses() {
  const { user } = useAuth()
  const [courses, setCourses] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false)
  const [isCreateCourseModalOpen, setIsCreateCourseModalOpen] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<any>(null)
  
  const { call: loadCourses } = useApiCall<any[]>()

  useEffect(() => {
    if (user?.role === 'teacher') {
      loadTeacherCourses()
      loadAllStudents()
    }
  }, [user])

  const loadTeacherCourses = async () => {
    setIsLoading(true)
    const result = await loadCourses(
      () => coursesApi.getCourses({ teacher_id: user?.id }),
      { errorMessage: 'Ошибка загрузки курсов' }
    )
    
    if (result) {
      setCourses(result)
    }
    setIsLoading(false)
  }

  const loadAllStudents = async () => {
    try {
      const data = await usersApi.getUsers({ limit: 100 })
      const studentUsers = data.filter(u => u.role === 'student')
      setStudents(studentUsers)
    } catch (error) {
      console.error('Error loading students:', error)
    }
  }

  const handleAddStudentToCourse = async (studentId: number) => {
    if (!selectedCourse) return
    
    try {
      // Здесь будет API вызов для добавления студента на курс
      toast.success('Студент добавлен на курс')
      setIsAddStudentModalOpen(false)
    } catch (error) {
      toast.error('Ошибка добавления студента')
    }
  }

  const handleCreateCourse = async (courseData: any) => {
    try {
      await coursesApi.createCourse({
        ...courseData,
        teacher_id: user?.id
      })
      toast.success('Курс создан')
      setIsCreateCourseModalOpen(false)
      loadTeacherCourses()
    } catch (error) {
      toast.error('Ошибка создания курса')
    }
  }

  if (isLoading) {
    return <Loader fullScreen />
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Мои курсы</h1>
        <Button onClick={() => setIsCreateCourseModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Создать курс
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <Card key={course.id} className="hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full mb-2">
                  {course.code}
                </span>
                <h3 className="text-lg font-semibold text-gray-900">
                  {course.name}
                </h3>
                {course.description && (
                  <p className="text-gray-600 text-sm mt-1">
                    {course.description}
                  </p>
                )}
              </div>
              <BookOpen className="h-8 w-8 text-gray-400" />
            </div>

            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center text-sm text-gray-600">
                  <Users className="h-4 w-4 mr-1" />
                  <span>15 студентов</span>
                </div>
                
                <div className="flex space-x-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSelectedCourse(course)
                      setIsAddStudentModalOpen(true)
                    }}
                  >
                    <UserPlus className="h-4 w-4 mr-1" />
                    Добавить студента
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Модальное окно создания курса */}
      <Modal
        isOpen={isCreateCourseModalOpen}
        onClose={() => setIsCreateCourseModalOpen(false)}
        title="Создать новый курс"
        maxWidth="lg"
      >
        <CourseForm
          onSubmit={handleCreateCourse}
          onCancel={() => setIsCreateCourseModalOpen(false)}
        />
      </Modal>

      {/* Модальное окно добавления студента */}
      <Modal
        isOpen={isAddStudentModalOpen}
        onClose={() => {
          setIsAddStudentModalOpen(false)
          setSelectedCourse(null)
        }}
        title={`Добавить студента на курс: ${selectedCourse?.name}`}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Выберите студента
            </label>
            <select
              className="input"
              onChange={(e) => {
                const studentId = parseInt(e.target.value)
                if (studentId) {
                  handleAddStudentToCourse(studentId)
                }
              }}
            >
              <option value="">Выберите студента...</option>
              {students.map(student => (
                <option key={student.id} value={student.id}>
                  {student.name} ({student.email})
                </option>
              ))}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  )
}

interface CourseFormProps {
  onSubmit: (data: any) => void
  onCancel: () => void
}

function CourseForm({ onSubmit, onCancel }: CourseFormProps) {
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    status: 'active'
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Код курса"
        required
        value={formData.code}
        onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))}
        placeholder="CS101"
      />
      
      <Input
        label="Название курса"
        required
        value={formData.name}
        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
        placeholder="Введение в программирование"
      />
      
      <Textarea
        label="Описание"
        value={formData.description}
        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
        placeholder="Краткое описание курса..."
        rows={3}
      />
      
      <Select
        label="Статус"
        value={formData.status}
        onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
        options={[
          { value: 'active', label: 'Активен' },
          { value: 'inactive', label: 'Неактивен' }
        ]}
      />
      
      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Отмена
        </Button>
        <Button type="submit">
          Создать курс
        </Button>
      </div>
    </form>
  )
}
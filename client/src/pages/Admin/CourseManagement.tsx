import { useState, useEffect } from 'react'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Modal } from '../../components/common/Modal'
import { Input } from '../../components/common/Input'
import { Textarea } from '../../components/common/Textarea'
import { Select } from '../../components/common/Select'
import { DataLoader } from '../../components/common/DataLoader'
import { 
  BookOpen, 
  Users, 
  Plus, 
  Edit, 
  Trash2,
  UserPlus,
  Search,
  Filter
} from 'lucide-react'
import { coursesApi } from '../../api/courses'
import { usersApi } from '../../api/users'
import { useApiCall } from '../../hooks/useApiCall'
import toast from 'react-hot-toast'
import { Course } from '@/types'

interface CourseWithStats extends Course {
  students_count: number
  assignments_count: number
  teacher_name?: string
}

export default function CourseManagement() {
  const [courses, setCourses] = useState<CourseWithStats[]>([])
  const [teachers, setTeachers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<CourseWithStats | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const { call: loadCourses } = useApiCall<CourseWithStats[]>()

  useEffect(() => {
    loadAllCourses()
    loadAllTeachers()
  }, [])

  const loadAllCourses = async () => {
    setIsLoading(true)
    const result = await loadCourses(
      async () => {
        const data = await coursesApi.getCourses()
        
        // Добавляем статистику для каждого курса
        const coursesWithStats = await Promise.all(
          data.map(async (course) => {
            try {
              const students = await coursesApi.getCourseStudents(course.id_course)
              return {
                ...course,
                students_count: students.length,
                assignments_count: 0, // Нужно будет добавить API для этого
                teacher_name: teachers.find(t => t.id_user === course.teacher_course)?.name_user
              }
            } catch (error) {
              return { ...course, students_count: 0, assignments_count: 0 }
            }
          })
        )
        
        return coursesWithStats
      },
      { errorMessage: 'Ошибка загрузки курсов' }
    )

    if (result) {
      setCourses(result)
    }
    setIsLoading(false)
  }

  const loadAllTeachers = async () => {
    try {
      const data = await usersApi.getUsers({ role: 'teacher' })
      setTeachers(data)
    } catch (error) {
      console.error('Error loading teachers:', error)
    }
  }

  const handleCreateCourse = async (courseData: any) => {
    try {
      await coursesApi.createCourse(courseData)
      toast.success('Курс создан')
      setIsCreateModalOpen(false)
      loadAllCourses()
    } catch (error) {
      toast.error('Ошибка создания курса')
    }
  }

  const handleDeleteCourse = async (courseId: number, courseName: string) => {
    if (!window.confirm(`Вы уверены, что хотите удалить курс "${courseName}"?`)) {
      return
    }
    
    try {
      // Здесь будет API вызов для удаления курса
      setCourses(prev => prev.filter(course => course.id_course !== courseId))
      toast.success('Курс удален')
    } catch (error) {
      toast.error('Ошибка удаления курса')
    }
  }

  const filteredCourses = courses.filter(course => {
    const matchesSearch = 
      course.code_course.toLowerCase().includes(search.toLowerCase()) ||
      course.name_course.toLowerCase().includes(search.toLowerCase()) ||
      course.teacher_name?.toLowerCase().includes(search.toLowerCase())
    
    const matchesStatus = 
      statusFilter === 'all' || course.status_course === statusFilter
    
    return matchesSearch && matchesStatus
  })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">
          Управление курсами
        </h1>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Создать курс
        </Button>
      </div>

      {/* Фильтры */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="flex items-center">
              <Search className="h-5 w-5 text-gray-400 mr-2" />
              <Input
                placeholder="Поиск по названию, коду или преподавателю..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          
          <div>
            <div className="flex items-center">
              <Filter className="h-5 w-5 text-gray-400 mr-2" />
              <select
                className="input"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Все статусы</option>
                <option value="active">Активные</option>
                <option value="inactive">Неактивные</option>
                <option value="archived">Архивированные</option>
              </select>
            </div>
          </div>
          
          <div className="flex items-center justify-end">
            <span className="text-sm text-gray-600">
              Найдено: {filteredCourses.length} курсов
            </span>
          </div>
        </div>
      </Card>

      <DataLoader
        isLoading={isLoading}
        isEmpty={filteredCourses.length === 0}
        emptyMessage="Курсы не найдены"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <Card key={course.id_course} className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full mb-2">
                    {course.code_course}
                  </span>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {course.name_course}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Преподаватель: {course.teacher_name || 'Не назначен'}
                  </p>
                  {course.description_course && (
                    <p className="text-gray-600 text-sm mt-2 line-clamp-2">
                      {course.description_course}
                    </p>
                  )}
                </div>
                <BookOpen className="h-8 w-8 text-gray-400" />
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex space-x-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      <span>{course.students_count} студентов</span>
                    </div>
                    <div>
                      <span>{course.assignments_count} заданий</span>
                    </div>
                  </div>
                  
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    course.status_course === 'active' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {course.status_course === 'active' ? 'Активен' : 'Неактивен'}
                  </span>
                </div>

                <div className="flex justify-between space-x-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSelectedCourse(course)
                      setIsAddStudentModalOpen(true)
                    }}
                  >
                    <UserPlus className="h-4 w-4 mr-1" />
                    Студенты
                  </Button>
                  
                  <div className="flex space-x-1">
                    <button
                      onClick={() => {
                        // Редактирование курса
                        console.log('Edit course:', course.id_course)
                      }}
                      className="p-1.5 rounded-md text-gray-400 hover:text-blue-500 hover:bg-blue-50"
                      title="Редактировать"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCourse(course.id_course, course.name_course)}
                      className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50"
                      title="Удалить"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </DataLoader>

      {/* Модальное окно создания курса */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Создать новый курс"
        maxWidth="lg"
      >
        <CourseForm
          teachers={teachers}
          onSubmit={handleCreateCourse}
          onCancel={() => setIsCreateModalOpen(false)}
        />
      </Modal>

      {/* Модальное окно управления студентами */}
      {selectedCourse && (
        <CourseStudentsModal
          course={selectedCourse}
          isOpen={isAddStudentModalOpen}
          onClose={() => {
            setIsAddStudentModalOpen(false)
            setSelectedCourse(null)
          }}
        />
      )}
    </div>
  )
}

interface CourseFormProps {
  teachers: any[]
  onSubmit: (data: any) => void
  onCancel: () => void
}

function CourseForm({ teachers, onSubmit, onCancel }: CourseFormProps) {
  const [formData, setFormData] = useState({
    code_course: '',
    name_course: '',
    description_course: '',
    teacher_course: '',
    status_course: 'active'
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.teacher_course) {
      alert('Выберите преподавателя')
      return
    }

    onSubmit({
      ...formData,
      teacher_course: parseInt(formData.teacher_course)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Код курса"
        required
        value={formData.code_course}
        onChange={(e) => setFormData(prev => ({ ...prev, code_course: e.target.value }))}
        placeholder="CS101"
      />
      
      <Input
        label="Название курса"
        required
        value={formData.name_course}
        onChange={(e) => setFormData(prev => ({ ...prev, name_course: e.target.value }))}
        placeholder="Введение в программирование"
      />
      
      <Textarea
        label="Описание"
        value={formData.description_course}
        onChange={(e) => setFormData(prev => ({ ...prev, description_course: e.target.value }))}
        placeholder="Краткое описание курса..."
        rows={3}
      />
      
      <Select
        label="Преподаватель"
        required
        value={formData.teacher_course}
        onChange={(e) => setFormData(prev => ({ ...prev, teacher_course: e.target.value }))}
        options={teachers.map(teacher => ({
          value: teacher.id_user.toString(),
          label: `${teacher.name_user} (${teacher.email_user})`
        }))}
      />
      
      <Select
        label="Статус"
        value={formData.status_course}
        onChange={(e) => setFormData(prev => ({ ...prev, status_course: e.target.value }))}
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

interface CourseStudentsModalProps {
  course: CourseWithStats
  isOpen: boolean
  onClose: () => void
}

function CourseStudentsModal({ course, isOpen, onClose }: CourseStudentsModalProps) {
  const [students, setStudents] = useState<any[]>([])
  const [availableStudents, setAvailableStudents] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (isOpen) {
      loadCourseStudents()
      loadAvailableStudents()
    }
  }, [isOpen, course])

  const loadCourseStudents = async () => {
    try {
      const data = await coursesApi.getCourseStudents(course.id_course)
      setStudents(data)
    } catch (error) {
      console.error('Error loading course students:', error)
    }
  }

  const loadAvailableStudents = async () => {
    try {
      const allStudents = await usersApi.getUsers({ role: 'student' })
      const courseStudents = await coursesApi.getCourseStudents(course.id_course)
      const courseStudentIds = new Set(courseStudents.map(s => s.id_user))
      
      const available = allStudents.filter(s => !courseStudentIds.has(s.id_user))
      setAvailableStudents(available)
    } catch (error) {
      console.error('Error loading available students:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddStudent = async (studentId: number) => {
    try {
      await coursesApi.addStudentToCourse(course.id_course, studentId)
      loadCourseStudents()
      loadAvailableStudents()
      toast.success('Студент добавлен на курс')
    } catch (error) {
      toast.error('Ошибка добавления студента')
    }
  }

  const handleRemoveStudent = async (studentId: number, studentName: string) => {
    if (!window.confirm(`Удалить студента "${studentName}" с курса?`)) {
      return
    }

    try {
      await coursesApi.removeStudentFromCourse(course.id_course, studentId)
      loadCourseStudents()
      loadAvailableStudents()
      toast.success('Студент удален с курса')
    } catch (error) {
      toast.error('Ошибка удаления студента')
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Студенты курса: ${course.name_course}`}
      maxWidth="xl"
    >
      <div className="space-y-6">
        {/* Список студентов на курсе */}
        <div>
          <h3 className="font-medium text-gray-900 mb-4">
            Студенты на курсе ({students.length})
          </h3>
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {students.map(student => (
              <div key={student.id_user} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{student.name_user}</p>
                  <p className="text-sm text-gray-500">{student.email_user}</p>
                  {student.group_user && (
                    <p className="text-sm text-gray-500">Группа: {student.group_user}</p>
                  )}
                </div>
                <button
                  onClick={() => handleRemoveStudent(student.id_user, student.name_user)}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-md"
                  title="Удалить с курса"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            {students.length === 0 && (
              <p className="text-center text-gray-500 py-4">На курсе пока нет студентов</p>
            )}
          </div>
        </div>

        {/* Добавить нового студента */}
        <div>
          <h3 className="font-medium text-gray-900 mb-4">
            Добавить студента на курс
          </h3>
          <select
            className="input w-full"
            onChange={(e) => {
              const studentId = parseInt(e.target.value)
              if (studentId) {
                handleAddStudent(studentId)
                e.target.value = ''
              }
            }}
            disabled={isLoading || availableStudents.length === 0}
          >
            <option value="">Выберите студента для добавления...</option>
            {availableStudents.map(student => (
              <option key={student.id_user} value={student.id_user}>
                {student.name_user} ({student.email_user}) {student.group_user && `- ${student.group_user}`}
              </option>
            ))}
          </select>
          {availableStudents.length === 0 && !isLoading && (
            <p className="text-sm text-gray-500 mt-2">
              Все студенты уже добавлены на этот курс
            </p>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t border-gray-200">
          <Button variant="secondary" onClick={onClose}>
            Закрыть
          </Button>
        </div>
      </div>
    </Modal>
  )
}
import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { coursesApi } from '../../api/courses'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Loader } from '../../components/common/Loader'
import { Modal } from '../../components/common/Modal'
import { Input } from '../../components/common/Input'
import { Textarea } from '../../components/common/Textarea'
import { Plus, BookOpen, Users, Calendar, Edit, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Courses() {
  const { user } = useAuth()
  const [courses, setCourses] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [editingCourse, setEditingCourse] = useState<any>(null)
  
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    status: 'active',
  })

  useEffect(() => {
    loadCourses()
  }, [])

  const loadCourses = async () => {
    try {
      setIsLoading(true)
      // Для преподавателей показываем только их курсы
      const params = user?.role === 'teacher' ? { teacher_id: user.id } : {}
      const data = await coursesApi.getCourses(params)
      setCourses(data)
    } catch (error) {
      toast.error('Ошибка загрузки курсов')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const courseData = {
        ...formData,
        teacher_id: user?.id,
      }

      if (isEditMode && editingCourse) {
        // Обновление курса
        // TODO: Добавить API для обновления
        toast.success('Курс обновлен')
      } else {
        // Создание курса
        await coursesApi.createCourse(courseData)
        toast.success('Курс создан')
      }

      setIsModalOpen(false)
      resetForm()
      loadCourses()
    } catch (error) {
      toast.error('Ошибка сохранения курса')
    }
  }

  const handleEdit = (course: any) => {
    setEditingCourse(course)
    setFormData({
      code: course.code,
      name: course.name,
      description: course.description || '',
      status: course.status,
    })
    setIsEditMode(true)
    setIsModalOpen(true)
  }

  const handleDelete = async (courseId: number) => {
    if (window.confirm('Вы уверены, что хотите удалить этот курс?')) {
      try {
        // TODO: Добавить API для удаления
        toast.success('Курс удален')
        loadCourses()
      } catch (error) {
        toast.error('Ошибка удаления курса')
      }
    }
  }

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      description: '',
      status: 'active',
    })
    setEditingCourse(null)
    setIsEditMode(false)
  }

  if (isLoading) {
    return <Loader fullScreen />
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">
          {user?.role === 'teacher' ? 'Мои курсы' : 'Все курсы'}
        </h1>
        {user?.role === 'teacher' && (
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Создать курс
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <Card key={course.id} className="hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full mb-2">
                  {course.code}
                </span>
                <h3 className="text-lg font-semibold text-gray-900">{course.name}</h3>
                <p className="text-gray-600 text-sm mt-1">{course.description}</p>
              </div>
              <BookOpen className="h-8 w-8 text-gray-400" />
            </div>

            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span className="flex items-center">
                    <Users className="h-4 w-4 mr-1" />
                    {/* TODO: Добавить количество студентов */}
                    0 студентов
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    course.status === 'active' 
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {course.status === 'active' ? 'Активен' : 'Неактивен'}
                  </span>
                </div>
                
                {user?.role === 'teacher' && (
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(course)}
                      className="p-1.5 rounded-md text-gray-400 hover:text-blue-500 hover:bg-blue-50"
                      title="Редактировать"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(course.id)}
                      className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50"
                      title="Удалить"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          resetForm()
        }}
        title={isEditMode ? 'Редактировать курс' : 'Создать курс'}
        maxWidth="lg"
      >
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
            placeholder="Краткое описание курса"
            rows={3}
          />
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Статус
            </label>
            <select
              className="input"
              value={formData.status}
              onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
            >
              <option value="active">Активен</option>
              <option value="inactive">Неактивен</option>
            </select>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setIsModalOpen(false)
                resetForm()
              }}
            >
              Отмена
            </Button>
            <Button type="submit">
              {isEditMode ? 'Сохранить' : 'Создать'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
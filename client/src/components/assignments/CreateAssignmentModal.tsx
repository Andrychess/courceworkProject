import { useState, useEffect, useCallback, useMemo } from 'react'
import { Modal } from '../common/Modal'
import { Button } from '../common/Button'
import { Input } from '../common/Input'
import { Textarea } from '../common/Textarea'
import { Select } from '../common/Select'
import { Loader } from '../common/Loader'
import { Calendar, Plus, AlertCircle } from 'lucide-react'
import { assignmentsApi } from '../../api/assignments'
import { coursesApi } from '../../api/courses'
import { useApiCall } from '../../hooks/useApiCall'
import { formatDate } from '../../lib/utils'
import type { Course, Assignment } from '../../types'
import { toast } from 'react-hot-toast'

interface CreateAssignmentModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  teacherId: number
}

interface FormData {
  course_id: string
  name: string
  description: string
  max_score: number
  deadline: string
}

const DEFAULT_FORM_DATA: FormData = {
  course_id: '',
  name: '',
  description: '',
  max_score: 100,
  deadline: ''
}

export function CreateAssignmentModal({
  isOpen,
  onClose,
  onSuccess,
  teacherId
}: CreateAssignmentModalProps) {
  const [formData, setFormData] = useState<FormData>(DEFAULT_FORM_DATA)
  const [courses, setCourses] = useState<Course[]>([])
  
  // Используем хук для API вызовов
  const { call: loadCourses, isLoading: isLoadingCourses } = useApiCall<Course[]>()
  const { call: createAssignment, isLoading: isCreating } = useApiCall<Assignment>()

  // Мемоизированные вычисления
  const hasDeadline = useMemo(() => !!formData.deadline, [formData.deadline])
  const deadlineDate = useMemo(() => 
    formData.deadline ? new Date(formData.deadline) : null,
    [formData.deadline]
  )

  const isValidForm = useMemo(() => {
    return formData.course_id.trim() !== '' && formData.name.trim() !== ''
  }, [formData.course_id, formData.name])

  const handleLoadCourses = useCallback(async () => {
    await loadCourses(
      () => coursesApi.getCourses({ teacher_id: teacherId }),
      {
        onSuccess: (data) => setCourses(data),
        errorMessage: 'Ошибка загрузки курсов'
      }
    )
  }, [teacherId, loadCourses])

  useEffect(() => {
    if (isOpen) {
      handleLoadCourses()
    }
  }, [isOpen, handleLoadCourses])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isValidForm) {
      toast.error('Заполните обязательные поля')
      return
    }

    const assignmentData = {
      course_id: parseInt(formData.course_id),
      name: formData.name.trim(),
      description: formData.description.trim() || undefined,
      max_score: formData.max_score,
      deadline: formData.deadline ? new Date(formData.deadline).toISOString() : undefined
    }

    const result = await createAssignment(
      () => assignmentsApi.createAssignment(assignmentData),
      {
        successMessage: 'Задание успешно создано!',
        errorMessage: 'Ошибка создания задания'
      }
    )

    if (result) {
      onSuccess()
      resetForm()
      onClose()
    }
  }

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'max_score' ? Math.max(0, Math.min(100, parseInt(value) || 0)) : value
    }))
  }, [])

  const resetForm = useCallback(() => {
    setFormData(DEFAULT_FORM_DATA)
  }, [])

  const handleClose = useCallback(() => {
    resetForm()
    onClose()
  }, [resetForm, onClose])

  // Оптимизированный рендеринг опций курсов
  const courseOptions = useMemo(() => 
    courses.map(course => ({
      value: course.id.toString(),
      label: `${course.code} - ${course.name}`
    })),
    [courses]
  )

  const hasCourses = courses.length > 0

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Создать новое задание"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-4">
          {isLoadingCourses ? (
            <div className="flex items-center justify-center py-8">
              <Loader />
              <span className="ml-2">Загрузка курсов...</span>
            </div>
          ) : !hasCourses ? (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-900">Нет доступных курсов</h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    У вас нет курсов. Сначала создайте курс в разделе "Курсы".
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <>
              <Select
                label="Курс *"
                name="course_id"
                required
                value={formData.course_id}
                onChange={handleChange}
                options={courseOptions}
              />

              <Input
                label="Название задания *"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="Например: Эссе по программированию"
                maxLength={100}
              />

              <Textarea
                label="Описание"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Опишите требования к заданию..."
                rows={3}
                maxLength={500}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Максимальный балл"
                  type="number"
                  name="max_score"
                  value={formData.max_score}
                  onChange={handleChange}
                  min="0"
                  max="100"
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      Срок сдачи (опционально)
                    </div>
                  </label>
                  <Input
                    type="datetime-local"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    min={new Date().toISOString().slice(0, 16)}
                  />
                </div>
              </div>

              {hasDeadline && deadlineDate && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    📅 Студенты должны сдать работу до: {formatDate(deadlineDate.toISOString())}
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={isCreating}
          >
            Отмена
          </Button>
          <Button
            type="submit"
            disabled={isCreating || !hasCourses || !isValidForm}
          >
            {isCreating ? (
              <>
                <Loader size="sm" />
                <span className="ml-2">Создание...</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Создать задание
              </>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
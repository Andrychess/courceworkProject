import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Textarea } from '../../components/common/Textarea'
import { Select } from '../../components/common/Select'
import { Loader } from '../../components/common/Loader'
import { Upload, FileText, X, Calendar, Award } from 'lucide-react'
import { essaysApi } from '../../api/essays'
import { assignmentsApi } from '../../api/assignments'
import { useApiCall } from '../../hooks/useApiCall'
import toast from 'react-hot-toast'
import { DataLoader } from '../../components/common/DataLoader'

export default function CreateEssay() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user, isLoading: authLoading } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [assignments, setAssignments] = useState<any[]>([])
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null)

  const { call: loadAssignments, isLoading: isLoadingAssignments, error: assignmentsError } = useApiCall<any[]>()

  const [formData, setFormData] = useState({
    assignment_id: searchParams.get('assignment_id') || '',
    title: '',
    content: '',
  })

  // Загрузка заданий
  const loadStudentAssignments = async () => {
    if (!user?.id) return

    const result = await loadAssignments(
      async () => {
        const data = await assignmentsApi.getAssignments()
        return data
      },
      {
        errorMessage: 'Ошибка загрузки заданий'
      }
    )

    if (result) {
      setAssignments(result)
      
      // Если есть assignment_id в URL, устанавливаем его
      const assignmentId = searchParams.get('assignment_id')
      if (assignmentId) {
        loadAssignmentDetails(assignmentId)
      }
    }
  }

  const loadAssignmentDetails = async (assignmentId: string) => {
    try {
      const assignment = await assignmentsApi.getAssignment(parseInt(assignmentId))
      setSelectedAssignment(assignment)

      // Автоматически заполняем название работы
      if (!formData.title && assignment) {
        setFormData(prev => ({
          ...prev,
          title: `Работа по "${assignment.name}"`
        }))
      }
    } catch (error) {
      console.error('Error loading assignment details:', error)
      toast.error('Ошибка загрузки деталей задания')
    }
  }

  useEffect(() => {
    if (user && !authLoading) {
      loadStudentAssignments()
    }
  }, [user, authLoading])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Проверяем размер файла (макс 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Файл слишком большой (макс. 10MB)')
        return
      }

      // Проверяем расширение
      const allowedExtensions = ['.txt', '.docx', '.pdf']
      const fileExt = file.name.split('.').pop()?.toLowerCase()

      if (!fileExt || !allowedExtensions.includes(`.${fileExt}`)) {
        toast.error('Разрешены только файлы: .txt, .docx, .pdf')
        return
      }

      setSelectedFile(file)

      // Устанавливаем название из имени файла
      if (!formData.title) {
        const fileNameWithoutExt = file.name.split('.').slice(0, -1).join('.')
        setFormData(prev => ({
          ...prev,
          title: fileNameWithoutExt
        }))
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.assignment_id) {
      toast.error('Выберите задание')
      return
    }

    if (!formData.content && !selectedFile) {
      toast.error('Введите текст работы или загрузите файл')
      return
    }

    setIsLoading(true)

    try {
      let contentToSubmit = formData.content

      // Если загружен файл, читаем его содержимое
      if (selectedFile) {
        if (selectedFile.type === 'text/plain' || selectedFile.name.endsWith('.txt')) {
          contentToSubmit = await selectedFile.text()
        } else {
          // Для других форматов просто указываем что файл загружен
          contentToSubmit = `[Файл: ${selectedFile.name}]`
        }
      }

      const essayData = {
        assignment_id: parseInt(formData.assignment_id),
        author_id: user!.id,
        title: formData.title || 'Без названия',
        content: contentToSubmit,
        file_path: selectedFile?.name
      }

      const essay = await essaysApi.createEssay(essayData)

      // Если есть файл, загружаем его отдельно
      if (selectedFile) {
        try {
          await essaysApi.uploadEssayFile(selectedFile, parseInt(formData.assignment_id))
        } catch (uploadError) {
          console.error('File upload error:', uploadError)
          // Файл не загрузился, но эссе создано - это нормально
        }
      }

      toast.success('Работа успешно отправлена!')
      navigate(`/essays/${essay.id}`)

    } catch (error: any) {
      console.error('Error creating essay:', error)
      const errorMessage = error.response?.data?.detail || error.message || 'Ошибка отправки работы'
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    // Если изменилось задание, загружаем детали
    if (name === 'assignment_id' && value) {
      loadAssignmentDetails(value)
    }
  }

  const wordCount = formData.content.trim().split(/\s+/).filter(Boolean).length

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Требуется авторизация</h2>
          <p className="text-gray-600 mb-4">Пожалуйста, войдите в систему для создания работы</p>
          <Button onClick={() => navigate('/login')}>
            Войти в систему
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Отправить работу</h1>
          <p className="text-gray-600 mt-1">
            Создайте новую работу для выбранного задания
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={() => navigate('/assignments')}
        >
          Выбрать другое задание
        </Button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Левая колонка - информация о задании */}
          <div className="space-y-6">
            <Card title="Информация о задании">
              <DataLoader
                isLoading={isLoadingAssignments}
                error={assignmentsError}
                isEmpty={assignments.length === 0 && !isLoadingAssignments}
                emptyMessage="Нет доступных заданий"
                onRetry={loadStudentAssignments}
              >
                <div className="space-y-4">
                  <Select
                    label="Выберите задание *"
                    name="assignment_id"
                    required
                    value={formData.assignment_id}
                    onChange={handleChange}
                    options={assignments.map(assignment => ({
                      value: assignment.id.toString(),
                      label: `${assignment.name} (${assignment.max_score} баллов)`
                    }))}
                  />

                  {selectedAssignment && (
                    <div className="space-y-3 p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Макс. балл:</span>
                        <span className="font-medium">{selectedAssignment.max_score}</span>
                      </div>

                      {selectedAssignment.deadline && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Срок сдачи:</span>
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                            <span className="font-medium">
                              {new Date(selectedAssignment.deadline).toLocaleDateString('ru-RU')}
                            </span>
                          </div>
                        </div>
                      )}

                      {selectedAssignment.description && (
                        <div className="text-sm text-gray-600">
                          <div className="font-medium mb-1">Описание:</div>
                          <div className="text-sm">{selectedAssignment.description}</div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </DataLoader>
            </Card>

            <Card title="Загрузка файла (опционально)">
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-500 transition-colors">
                  <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    onChange={handleFileChange}
                    accept=".txt,.docx,.pdf"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer block">
                    <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <div className="text-sm text-gray-600 mb-2">
                      <span className="font-medium text-primary-600">Нажмите для загрузки</span> или перетащите файл
                    </div>
                    <p className="text-xs text-gray-500">
                      Поддерживаются файлы: .txt, .docx, .pdf (макс. 10MB)
                    </p>
                  </label>
                </div>

                {selectedFile && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <FileText className="h-5 w-5 text-gray-400 mr-2" />
                      <div>
                        <p className="font-medium">{selectedFile.name}</p>
                        <p className="text-sm text-gray-500">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="p-1 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Правая колонка - текст работы */}
          <div className="lg:col-span-2">
            <Card title="Текст работы">
              <div className="space-y-4">
                <Input
                  label="Название работы *"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Введите название вашей работы"
                />

                <Textarea
                  label="Текст работы *"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  placeholder="Введите текст вашей работы здесь..."
                  rows={15}
                  className="font-mono text-sm"
                  required={!selectedFile}
                />

                <div className="flex justify-between items-center text-sm text-gray-500">
                  <div>
                    <p>Слов: {wordCount}</p>
                    <p>Символов: {formData.content.length}</p>
                  </div>
                  <div className="text-right">
                    {selectedAssignment && (
                      <p className="font-medium text-gray-900">
                        Максимальный балл: {selectedAssignment.max_score}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            <div className="mt-6 flex justify-between space-x-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/essays')}
              >
                Отмена
              </Button>

              <div className="flex space-x-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    // Предпросмотр работы
                    alert('Функция предпросмотра в разработке')
                  }}
                >
                  Предпросмотр
                </Button>

                <Button
                  type="submit"
                  disabled={isLoading || !formData.assignment_id || (!formData.content && !selectedFile)}
                >
                  {isLoading ? (
                    <>
                      <Loader size="sm" />
                      <span className="ml-2">Отправка...</span>
                    </>
                  ) : (
                    'Отправить на проверку'
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
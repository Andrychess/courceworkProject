import { useState, useEffect, useCallback, useMemo } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { CreateAssignmentModal } from '../../components/assignments/CreateAssignmentModal'
import { DataLoader, SkeletonLoader } from '../../components/common/DataLoader'
import { Plus, Calendar, FileText, Users, Trash2, Eye, Filter, Search, Clock, Award } from 'lucide-react'
import { assignmentsApi } from '../../api/assignments'
import { coursesApi } from '../../api/courses'
import { useApiCall } from '../../hooks/useApiCall'
import { useDebounce } from '../../hooks/useDebounce'
import toast from 'react-hot-toast'
import { formatDate, formatDateShort } from '../../lib/utils'
import { Link } from 'react-router-dom'
import type { Assignment, Course } from '../../types'

// Расширенный интерфейс для Assignment с дополнительными полями
interface ExtendedAssignment extends Assignment {
  course?: {
    id_course: number
    code_course: string
    name_course: string
  }
  essays_count?: number
  days_until_deadline?: number
  assignment_status?: 'active' | 'upcoming' | 'overdue' | 'no_deadline'
}

interface ExtendedCourse extends Course {
  assignments_count?: number
}

export default function Assignments() {
  const { user } = useAuth()
  const [assignments, setAssignments] = useState<ExtendedAssignment[]>([])
  const [courses, setCourses] = useState<ExtendedCourse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  
  const debouncedSearchQuery = useDebounce(searchQuery, 300)
  
  // Используем хук для API вызовов
  const { call: loadData, error } = useApiCall<ExtendedAssignment[]>()

  // Мемоизированные вычисления
  const filteredAssignments = useMemo(() => {
    let filtered = assignments

    // Фильтрация по курсу
    if (selectedCourse !== 'all') {
      filtered = filtered.filter(a => a.id_course.toString() === selectedCourse)
    }

    // Фильтрация по поисковому запросу
    if (debouncedSearchQuery) {
      const query = debouncedSearchQuery.toLowerCase()
      filtered = filtered.filter(a => 
        a.name_assignment.toLowerCase().includes(query) ||
        a.description_assignment?.toLowerCase().includes(query) ||
        a.course?.name_course.toLowerCase().includes(query) ||
        a.course?.code_course.toLowerCase().includes(query)
      )
    }

    // Фильтрация по статусу
    if (statusFilter !== 'all') {
      filtered = filtered.filter(a => {
        if (!a.deadline_date) return statusFilter === 'no_deadline'
        
        const deadlineDate = new Date(a.deadline_date)
        const now = new Date()
        const daysDiff = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        
        if (statusFilter === 'active') {
          return daysDiff > 3 && daysDiff <= 30
        } else if (statusFilter === 'upcoming') {
          return daysDiff <= 3 && daysDiff >= 0
        } else if (statusFilter === 'overdue') {
          return daysDiff < 0
        }
        return false
      })
    }

    return filtered
  }, [assignments, selectedCourse, debouncedSearchQuery, statusFilter])

  const courseOptions = useMemo(() => 
    courses.map(course => ({
      value: course.id_course.toString(),
      label: `${course.code_course} - ${course.name_course} (${course.assignments_count || 0})`
    })),
    [courses]
  )

  const calculateAssignmentStatus = useCallback((deadline?: string): 'active' | 'upcoming' | 'overdue' | 'no_deadline' => {
    if (!deadline) return 'no_deadline'
    
    const deadlineDate = new Date(deadline)
    const now = new Date()
    const daysDiff = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysDiff < 0) return 'overdue'
    if (daysDiff <= 3) return 'upcoming'
    return 'active'
  }, [])

  const getStatusColorClass = useCallback((status: 'active' | 'upcoming' | 'overdue' | 'no_deadline') => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'upcoming': return 'bg-yellow-100 text-yellow-800'
      case 'overdue': return 'bg-red-100 text-red-800'
      case 'no_deadline': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }, [])

  const getStatusDisplayText = useCallback((status: 'active' | 'upcoming' | 'overdue' | 'no_deadline', deadline?: string) => {
    if (status === 'no_deadline') return 'Без срока'
    if (!deadline) return status === 'active' ? 'Активно' : status
    
    const deadlineDate = new Date(deadline)
    const now = new Date()
    const daysDiff = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    
    if (status === 'overdue') return 'Просрочено'
    if (daysDiff === 0) return 'Сегодня'
    if (daysDiff === 1) return 'Завтра'
    if (daysDiff <= 3) return `${daysDiff} дня`
    return `${daysDiff} дней`
  }, [])

  const loadAssignments = useCallback(async () => {
    setIsLoading(true)
    
    const result = await loadData(async () => {
      let assignmentsData: ExtendedAssignment[] = []
      
      if (user?.role === 'teacher' || user?.role_user === 'teacher') {
        // Преподаватель видит задания своих курсов
        const coursesData = await coursesApi.getCourses({ teacher_course: user.id })
        const extendedCourses: ExtendedCourse[] = coursesData.map(course => ({
          ...course,
          assignments_count: 0
        }))
        setCourses(extendedCourses)
        
        if (coursesData.length > 0) {
          const allAssignments: ExtendedAssignment[] = []
          
          // Загружаем задания для каждого курса параллельно
          const assignmentPromises = coursesData.map(async (course) => {
            try {
              const courseAssignments = await assignmentsApi.getAssignments({
                id_course: course.id_course
              })
              
              const extendedAssignments: ExtendedAssignment[] = courseAssignments.map((assignment: Assignment) => ({
                ...assignment,
                course: {
                  id_course: course.id_course,
                  code_course: course.code_course,
                  name_course: course.name_course
                },
                assignment_status: calculateAssignmentStatus(assignment.deadline_date),
                days_until_deadline: assignment.deadline_date ? 
                  Math.ceil((new Date(assignment.deadline_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : 
                  undefined
              }))
              
              return extendedAssignments
            } catch (error) {
              console.error(`Error loading assignments for course ${course.id_course}:`, error)
              return []
            }
          })
          
          const results = await Promise.allSettled(assignmentPromises)
          results.forEach(result => {
            if (result.status === 'fulfilled') {
              allAssignments.push(...result.value)
            }
          })
          
          assignmentsData = allAssignments
          
          // Обновляем количество заданий для каждого курса
          const updatedCourses = extendedCourses.map(course => ({
            ...course,
            assignments_count: allAssignments.filter(a => a.id_course === course.id_course).length
          }))
          setCourses(updatedCourses)
        }
      } else {
        // Студент видит все доступные задания
        const fetchedAssignments = await assignmentsApi.getAssignments()
        
        // Получаем уникальные ID курсов
        const uniqueCourseIds = [...new Set(fetchedAssignments.map(a => a.id_course))]
        
        // Загружаем информацию о курсах параллельно
        const coursePromises = uniqueCourseIds.map(async (id) => {
          try {
            return await coursesApi.getCourse(id)
          } catch (error) {
            console.error(`Error loading course ${id}:`, error)
            return null
          }
        })
        
        const coursesData = await Promise.allSettled(coursePromises)
        
        // Добавляем информацию о курсе к каждому заданию
        assignmentsData = fetchedAssignments.map(assignment => {
          const courseResult = coursesData.find(r => 
            r.status === 'fulfilled' && r.value?.id_course === assignment.id_course
          )
          
          const course = courseResult?.status === 'fulfilled' ? courseResult.value : undefined
          
          return {
            ...assignment,
            course: course ? {
              id_course: course.id_course,
              code_course: course.code_course,
              name_course: course.name_course
            } : undefined,
            assignment_status: calculateAssignmentStatus(assignment.deadline_date),
            days_until_deadline: assignment.deadline_date ? 
              Math.ceil((new Date(assignment.deadline_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : 
              undefined
          }
        })
        
        // Обновляем список курсов
        const loadedCourses: ExtendedCourse[] = coursesData
          .filter(r => r.status === 'fulfilled' && r.value)
          .map(r => ({
            ...(r as PromiseFulfilledResult<Course>).value,
            assignments_count: assignmentsData.filter(a => a.id_course === (r as PromiseFulfilledResult<Course>).value.id_course).length
          }))
        
        setCourses(loadedCourses)
      }
      
      // Сортируем задания: сначала просроченные, затем с ближайшим дедлайном
      assignmentsData.sort((a, b) => {
        if (!a.deadline_date && !b.deadline_date) return 0
        if (!a.deadline_date) return 1
        if (!b.deadline_date) return -1
        
        const aDeadline = new Date(a.deadline_date)
        const bDeadline = new Date(b.deadline_date)
        
        // Сначала просроченные
        const now = new Date()
        if (aDeadline < now && bDeadline >= now) return -1
        if (aDeadline >= now && bDeadline < now) return 1
        
        // Затем по ближайшему дедлайну
        return aDeadline.getTime() - bDeadline.getTime()
      })
      
      return assignmentsData
    }, {
      errorMessage: 'Ошибка загрузки заданий'
    })

    if (result) {
      setAssignments(result)
    }
    
    setIsLoading(false)
  }, [user, loadData, calculateAssignmentStatus])

  useEffect(() => {
    loadAssignments()
  }, [loadAssignments])

  const handleDeleteAssignment = async (assignmentId: number, assignmentName: string) => {
    if (!window.confirm(`Вы уверены, что хотите удалить задание "${assignmentName}"?`)) {
      return
    }

    try {
      await assignmentsApi.deleteAssignment(assignmentId)
      setAssignments(prev => prev.filter(a => a.id_assignment !== assignmentId))
      toast.success('Задание удалено')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Ошибка удаления задания')
    }
  }

  const handleAssignmentCreated = useCallback(() => {
    loadAssignments()
    toast.success('Задание успешно создано!')
  }, [loadAssignments])

  // Статистика для превью
  const assignmentsStats = useMemo(() => {
    const total = assignments.length
    const active = assignments.filter(a => a.assignment_status === 'active').length
    const upcoming = assignments.filter(a => a.assignment_status === 'upcoming').length
    const overdue = assignments.filter(a => a.assignment_status === 'overdue').length
    const noDeadline = assignments.filter(a => a.assignment_status === 'no_deadline').length

    return { total, active, upcoming, overdue, noDeadline }
  }, [assignments])

  const isTeacher = user?.role === 'teacher' || user?.role_user === 'teacher'
  const isStudent = user?.role === 'student' || user?.role_user === 'student'
  const hasCourses = courses.length > 0

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            {isTeacher ? 'Мои задания' : 'Доступные задания'}
          </h1>
          <p className="text-gray-600 mt-1">
            {isTeacher
              ? 'Создавайте и управляйте заданиями для ваших курсов'
              : 'Выберите задание и отправьте свою работу'}
          </p>
        </div>

        {isTeacher && (
          <Button onClick={() => setIsModalOpen(true)} disabled={!hasCourses}>
            <Plus className="h-4 w-4 mr-2" />
            Создать задание
          </Button>
        )}
      </div>

      {/* Статистика */}
      {assignments.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-gray-900">{assignmentsStats.total}</div>
            <div className="text-sm text-gray-600">Всего</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-green-600">{assignmentsStats.active}</div>
            <div className="text-sm text-gray-600">Активные</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-yellow-600">{assignmentsStats.upcoming}</div>
            <div className="text-sm text-gray-600">Скоро дедлайн</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-red-600">{assignmentsStats.overdue}</div>
            <div className="text-sm text-gray-600">Просрочено</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-gray-600">{assignmentsStats.noDeadline}</div>
            <div className="text-sm text-gray-600">Без срока</div>
          </Card>
        </div>
      )}

      {/* Фильтры */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="flex items-center">
              <Search className="h-5 w-5 text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="Поиск по названию или курсу..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input text-sm"
              />
            </div>
          </div>

          {isTeacher && hasCourses && (
            <div>
              <div className="flex items-center">
                <Filter className="h-5 w-5 text-gray-400 mr-2" />
                <select
                  className="input text-sm"
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                >
                  <option value="all">Все курсы</option>
                  {courseOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center">
              <Filter className="h-5 w-5 text-gray-400 mr-2" />
              <select
                className="input text-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Все статусы</option>
                <option value="active">Активные</option>
                <option value="upcoming">Скоро дедлайн</option>
                <option value="overdue">Просрочено</option>
                <option value="no_deadline">Без срока</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Список заданий */}
      <DataLoader
        isLoading={isLoading}
        error={error}
        isEmpty={filteredAssignments.length === 0 && !isLoading}
        emptyMessage={
          isTeacher
            ? hasCourses
              ? 'Задания не найдены. Создайте первое задание для ваших курсов'
              : 'У вас нет курсов. Сначала создайте курс в разделе "Курсы"'
            : 'Нет доступных заданий. Ожидайте публикации заданий от преподавателей'
        }
        onRetry={loadAssignments}
        loadingText="Загрузка заданий..."
      >
        {isLoading ? (
          <SkeletonLoader count={3} />
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredAssignments.map((assignment) => {
              const statusClass = getStatusColorClass(assignment.assignment_status || 'no_deadline')
              const statusText = getStatusDisplayText(assignment.assignment_status || 'no_deadline', assignment.deadline_date)
              
              return (
                <Card key={assignment.id_assignment} className="hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <div className="flex items-center">
                          <FileText className="h-5 w-5 text-gray-400 mr-2" />
                          <h3 className="text-lg font-semibold text-gray-900">{assignment.name_assignment}</h3>
                        </div>
                        <span className={`ml-3 px-2 py-1 rounded-full text-xs font-medium ${statusClass}`}>
                          {statusText}
                        </span>
                      </div>

                      {assignment.course && (
                        <p className="text-gray-600 text-sm mb-2">
                          Курс: <span className="font-medium">{assignment.course.code_course} - {assignment.course.name_course}</span>
                        </p>
                      )}

                      {assignment.description_assignment && (
                        <p className="text-gray-600 text-sm line-clamp-2">{assignment.description_assignment}</p>
                      )}

                      <div className="flex items-center space-x-6 text-sm text-gray-500 mt-3">
                        {assignment.deadline_date ? (
                          <span className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            До {formatDate(assignment.deadline_date)}
                            {assignment.days_until_deadline !== undefined && (
                              <span className={`ml-2 px-2 py-0.5 rounded text-xs ${statusClass}`}>
                                {Math.abs(assignment.days_until_deadline)} дней
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            Без срока сдачи
                          </span>
                        )}
                        
                        <span className="font-medium text-gray-900 flex items-center">
                          <Award className="h-4 w-4 mr-1" />
                          Макс. балл: {assignment.max_score}
                        </span>
                        
                        {assignment.essays_count !== undefined && (
                          <span className="flex items-center">
                            <Users className="h-4 w-4 mr-1" />
                            {assignment.essays_count} работ
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-500">
                        Создано: {formatDateShort(assignment.created_at)}
                      </div>

                      <div className="flex space-x-2">
                        {isStudent ? (
                          <Link to={`/essays/create?assignment_id=${assignment.id_assignment}`}>
                            <Button size="sm">
                              Отправить работу
                            </Button>
                          </Link>
                        ) : isTeacher ? (
                          <div className="flex space-x-2">
                            <Link to={`/assignments/${assignment.id_assignment}/review`}>
                              <Button variant="secondary" size="sm">
                                <Eye className="h-4 w-4 mr-2" />
                                Просмотр работ
                              </Button>
                            </Link>
                            <button
                              onClick={() => handleDeleteAssignment(assignment.id_assignment, assignment.name_assignment)}
                              className="p-2 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                              title="Удалить"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </DataLoader>

      {/* Модальное окно создания задания */}
      {isTeacher && (
        <CreateAssignmentModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={handleAssignmentCreated}
          teacherId={user?.id || 0}
        />
      )}
    </div>
  )
}
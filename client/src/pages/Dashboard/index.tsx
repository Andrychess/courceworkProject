import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { StatsCard } from '../../components/dashboard/StatsCard'
import { StudentEssayList } from '../../components/essays/StudentEssayList'
import { TeacherAssignmentReview } from '../../components/assignments/TeacherAssignmentReview'
import { CheckCircle } from "lucide-react";
import { 
  BookOpen, 
  FileText, 
  Users, 
  BarChart3, 
  TrendingUp,
  Calendar,
  Award
} from 'lucide-react'
import { usersApi } from '../../api/users'
import { useApiCall } from '../../hooks/useApiCall'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<any>({})
  const [recentAssignments, setRecentAssignments] = useState<any[]>([])
  
  const { call: loadStats } = useApiCall<any>()

  useEffect(() => {
    if (user) {
      loadDashboardData()
    }
  }, [user])

  const loadDashboardData = async () => {
    if (user?.role_user === 'student') {
      await loadStudentStats()
    } else if (user?.role_user === 'teacher') {
      await loadTeacherStats()
    } else if (user?.role_user === 'admin') {
      await loadAdminStats()
    }
  }

  const loadStudentStats = async () => {
    const result = await loadStats(
      () => usersApi.getUserStats(user!.id_user),
      { errorMessage: 'Ошибка загрузки статистики' }
    )

    if (result) {
      setStats({
        totalEssays: result.total_essays || 0,
        avgScore: result.average_score || 0,
        pendingReviews: result.pending_reviews || 0,
        completedAssignments: result.completed_assignments || 0,
        improvementRate: result.improvement_rate || 0
      })
    }
  }

  const loadTeacherStats = async () => {
    // TODO: Загрузить статистику преподавателя
    setStats({
      totalStudents: 45,
      totalCourses: 5,
      pendingReviews: 12,
      avgClassScore: 78.5,
      activeAssignments: 8
    })
  }

  const loadAdminStats = async () => {
    const result = await loadStats(
      () => usersApi.getSystemStats(),
      { errorMessage: 'Ошибка загрузки статистики системы' }
    )

    if (result) {
      setStats({
        totalUsers: result.total_users || 0,
        totalEssays: result.total_essays || 0,
        activeCourses: result.active_courses || 0,
        systemLoad: result.system_load || 'Нормальная'
      })
    }
  }

  const getRoleSpecificStats = () => {
    if (user?.role_user === 'student') {
      return [
        { 
          title: 'Всего работ', 
          value: stats.totalEssays?.toString() || '0', 
          icon: FileText, 
          color: 'bg-blue-500',
          trend: stats.improvementRate ? { value: stats.improvementRate, isPositive: stats.improvementRate > 0 } : undefined
        },
        { 
          title: 'Средний балл', 
          value: stats.avgScore?.toFixed(1) || '0', 
          icon: Award, 
          color: 'bg-green-500' 
        },
        { 
          title: 'Ожидают проверки', 
          value: stats.pendingReviews?.toString() || '0', 
          icon: Calendar, 
          color: 'bg-yellow-500' 
        },
        { 
          title: 'Выполнено заданий', 
          value: stats.completedAssignments?.toString() || '0', 
          icon: CheckCircle, 
          color: 'bg-purple-500' 
        },
      ]
    } else if (user?.role_user === 'teacher') {
      return [
        { title: 'Студентов', value: stats.totalStudents?.toString() || '0', icon: Users, color: 'bg-blue-500' },
        { title: 'Курсов', value: stats.totalCourses?.toString() || '0', icon: BookOpen, color: 'bg-green-500' },
        { title: 'Ожидают проверки', value: stats.pendingReviews?.toString() || '0', icon: FileText, color: 'bg-yellow-500' },
        { title: 'Средний балл группы', value: stats.avgClassScore?.toFixed(1) || '0', icon: BarChart3, color: 'bg-purple-500' },
      ]
    } else {
      return [
        { title: 'Пользователей', value: stats.totalUsers?.toString() || '156', icon: Users, color: 'bg-blue-500' },
        { title: 'Работ', value: stats.totalEssays?.toString() || '342', icon: FileText, color: 'bg-green-500' },
        { title: 'Активных курсов', value: stats.activeCourses?.toString() || '24', icon: BookOpen, color: 'bg-yellow-500' },
        { title: 'Нагрузка системы', value: stats.systemLoad || 'Нормальная', icon: BarChart3, color: 'bg-purple-500' },
      ]
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">
        {user?.role_user === 'student' ? 'Мой дашборд' : 
         user?.role_user === 'teacher' ? 'Дашборд преподавателя' : 
         'Административный дашборд'}
      </h1>

      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {getRoleSpecificStats().map((stat, index) => (
          <StatsCard
            key={index}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            color={stat.color}
            trend={stat.trend}
          />
        ))}
      </div>

      {/* Ролевой контент */}
      <div className="space-y-8">
        {/* Для студента */}
        {user?.role_user === 'student' && (
          <>
            <StudentEssayList studentId={user.id_user} limit={5} />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Рекомендации для улучшения
                </h3>
                <div className="space-y-3">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      📝 Попробуйте использовать больше сложных предложений в следующей работе
                    </p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <p className="text-sm text-green-800">
                      ✅ Хорошо справляетесь с орфографией. Продолжайте в том же духе!
                    </p>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Ближайшие дедлайны
                </h3>
                <div className="space-y-3">
                  <div className="p-3 border border-yellow-200 rounded-lg">
                    <p className="font-medium">Эссе по программированию</p>
                    <p className="text-sm text-gray-600">До: 25 января 2024</p>
                    <p className="text-xs text-yellow-600 mt-1">⏰ Осталось 3 дня</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Для преподавателя */}
        {user?.role_user === 'teacher' && (
          <>
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Последние работы для проверки
              </h3>
              <TeacherAssignmentReview assignmentId={1} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Быстрые действия
                </h3>
                <div className="space-y-3">
                  <button className="w-full p-3 bg-blue-50 hover:bg-blue-100 rounded-lg text-left transition-colors">
                    <p className="font-medium text-blue-900">➕ Создать новое задание</p>
                    <p className="text-sm text-blue-700">Для ваших курсов</p>
                  </button>
                  <button className="w-full p-3 bg-green-50 hover:bg-green-100 rounded-lg text-left transition-colors">
                    <p className="font-medium text-green-900">👥 Управление студентами</p>
                    <p className="text-sm text-green-700">Добавить студентов на курсы</p>
                  </button>
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Активность студентов
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">Иванов Иван</p>
                      <p className="text-sm text-gray-600">Отправил новую работу</p>
                    </div>
                    <span className="text-sm text-gray-500">10 мин назад</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Для администратора */}
        {user?.role_user === 'admin' && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Системные уведомления
                </h3>
                <div className="space-y-3">
                  <div className="p-3 bg-green-50 rounded-lg">
                    <p className="font-medium text-green-900">✅ Система работает стабильно</p>
                    <p className="text-sm text-green-700 mt-1">
                      Все службы активны, ошибок не обнаружено
                    </p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="font-medium text-blue-900">🔄 Плановое обновление</p>
                    <p className="text-sm text-blue-700 mt-1">
                      Запланировано на 28 января в 02:00
                    </p>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Быстрый доступ
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <a href="/admin/users" className="p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-center transition-colors">
                    <Users className="h-6 w-6 mx-auto text-gray-600 mb-2" />
                    <p className="text-sm font-medium">Пользователи</p>
                  </a>
                  <a href="/admin/courses" className="p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-center transition-colors">
                    <BookOpen className="h-6 w-6 mx-auto text-gray-600 mb-2" />
                    <p className="text-sm font-medium">Курсы</p>
                  </a>
                  <a href="/teacher/review" className="p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-center transition-colors">
                    <FileText className="h-6 w-6 mx-auto text-gray-600 mb-2" />
                    <p className="text-sm font-medium">Проверка работ</p>
                  </a>
                  <a href="/analysis" className="p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-center transition-colors">
                    <BarChart3 className="h-6 w-6 mx-auto text-gray-600 mb-2" />
                    <p className="text-sm font-medium">Аналитика</p>
                  </a>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Последние действия в системе
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Новый пользователь зарегистрирован</p>
                    <p className="text-sm text-gray-600">student_new@university.ru</p>
                  </div>
                  <span className="text-sm text-gray-500">15 мин назад</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Создан новый курс</p>
                    <p className="text-sm text-gray-600">"Продвинутое программирование"</p>
                  </div>
                  <span className="text-sm text-gray-500">2 часа назад</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
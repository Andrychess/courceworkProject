import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  ClipboardList,
  BarChart3,
  Brain,
  User,
  Settings,
  LogOut,
  Users,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useMemo } from 'react'

interface NavigationItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  roles: ('student' | 'teacher' | 'admin')[]
}

const ALL_NAVIGATION_ITEMS: NavigationItem[] = [
  { name: 'Дашборд', href: '/dashboard', icon: LayoutDashboard, roles: ['student', 'teacher', 'admin'] },
  { name: 'Мои работы', href: '/essays', icon: FileText, roles: ['student'] },
  { name: 'Все работы', href: '/essays', icon: FileText, roles: ['teacher', 'admin'] },
  { name: 'Курсы', href: '/courses', icon: BookOpen, roles: ['student', 'teacher', 'admin'] },
  { name: 'Задания', href: '/assignments', icon: ClipboardList, roles: ['student', 'teacher', 'admin'] },
  { name: 'Студенты', href: '/students', icon: Users, roles: ['teacher', 'admin'] },
  { name: 'Анализ текста', href: '/analysis', icon: BarChart3, roles: ['student', 'teacher', 'admin'] },
  { name: 'Классификация', href: '/classification', icon: Brain, roles: ['student', 'teacher', 'admin'] },
  { name: 'Профиль', href: '/profile', icon: User, roles: ['student', 'teacher', 'admin'] },
  { name: 'Админ панель', href: '/admin', icon: Settings, roles: ['admin'] },
]

export function Sidebar() {
  const { user, logout } = useAuth()
  const location = useLocation()

  // Мемоизированная навигация
  const navigation = useMemo(() => {
    if (!user) return []
    return ALL_NAVIGATION_ITEMS.filter(item => item.roles.includes(user.role as any))
  }, [user])

  // Мемоизированное определение активной ссылки
  const isActive = useMemo(() => {
    return (href: string) => {
      if (href === '/dashboard') {
        return location.pathname === '/dashboard'
      }
      return location.pathname.startsWith(href)
    }
  }, [location.pathname])

  if (!user) return null

  return (
    <motion.aside
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0"
    >
      <div className="flex flex-col flex-grow pt-5 bg-white border-r border-gray-200 overflow-y-auto">
        <div className="flex items-center flex-shrink-0 px-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">EssayScorer</span>
          </div>
        </div>
        
        <div className="mt-8 flex-1 flex flex-col">
          <nav className="flex-1 px-2 space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)
              
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive: navIsActive }) =>
                    `group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                      active || navIsActive
                        ? 'bg-primary-50 text-primary-700 border-l-4 border-primary-500'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`
                  }
                  end={item.href === '/dashboard'}
                >
                  <Icon className="mr-3 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  {item.name}
                </NavLink>
              )
            })}
          </nav>
        </div>
        
        <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
          <div className="flex items-center w-full">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-primary-600 font-medium text-sm">
                {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </span>
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-700 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 capitalize truncate">
                {user.role === 'student' ? 'Студент' :
                 user.role === 'teacher' ? 'Преподаватель' :
                 'Администратор'}
              </p>
              {user.group && (
                <p className="text-xs text-gray-500 truncate">{user.group}</p>
              )}
            </div>
            <button
              onClick={logout}
              className="ml-2 p-1.5 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
              title="Выйти"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </motion.aside>
  )
}
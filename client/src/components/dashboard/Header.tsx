import { useAuth } from '../../hooks/useAuth'
import { Bell, Menu } from 'lucide-react'

export function Header() {
  const { user } = useAuth()

  return (
    <header className="bg-white shadow">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Добро пожаловать, {user?.name}!
            </h1>
            <p className="text-gray-600">
              {user?.role === 'student' ? 'Студент' : 
               user?.role === 'teacher' ? 'Преподаватель' : 
               'Администратор'}
              {user?.group && ` • ${user.group}`}
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Bell className="h-5 w-5 text-gray-600" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Menu className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
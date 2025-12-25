import { useState, useEffect } from 'react'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { DataLoader } from '../../components/common/DataLoader'
import { 
  Users, 
  Mail, 
  UserPlus, 
  Trash2, 
  Edit, 
  Shield,
  Search,
  Filter
} from 'lucide-react'
import { usersApi } from '../../api/users'
import { useApiCall } from '../../hooks/useApiCall'
import toast from 'react-hot-toast'

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([])
  const [filteredUsers, setFilteredUsers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  const { call: loadUsers } = useApiCall<any[]>()

  useEffect(() => {
    loadAllUsers()
  }, [])

  useEffect(() => {
    let result = users
    
    if (search) {
      const searchLower = search.toLowerCase()
      result = result.filter(user =>
        user.name.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        user.group?.toLowerCase().includes(searchLower)
      )
    }
    
    if (roleFilter !== 'all') {
      result = result.filter(user => user.role === roleFilter)
    }
    
    setFilteredUsers(result)
  }, [search, roleFilter, users])

  const loadAllUsers = async () => {
    setIsLoading(true)
    const result = await loadUsers(
      () => usersApi.getUsers({ limit: 100 }),
      { errorMessage: 'Ошибка загрузки пользователей' }
    )
    
    if (result) {
      setUsers(result)
      setFilteredUsers(result)
    }
    setIsLoading(false)
  }

  const handleDeleteUser = async (userId: number, userName: string) => {
    if (!window.confirm(`Вы уверены, что хотите удалить пользователя "${userName}"? Это действие нельзя отменить.`)) {
      return
    }

    try {
      await usersApi.deleteUser(userId)
      setUsers(prev => prev.filter(user => user.id !== userId))
      toast.success('Пользователь удален')
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || 'Ошибка удаления пользователя'
      toast.error(errorMessage)
      
      // Если ошибка связана с зависимостями, показываем дополнительную информацию
      if (error.response?.data?.detail?.includes('курс') || 
          error.response?.data?.detail?.includes('задани')) {
        toast.error('Сначала удалите связанные курсы и задания')
      }
    }
  }


  const handleChangeRole = async (userId: number, newRole: string) => {
    try {
      // Здесь будет API вызов для изменения роли
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, role: newRole } : user
      ))
      toast.success('Роль пользователя изменена')
    } catch (error) {
      toast.error('Ошибка изменения роли')
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800'
      case 'teacher': return 'bg-blue-100 text-blue-800'
      case 'student': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getRoleText = (role: string) => {
    switch (role) {
      case 'admin': return 'Администратор'
      case 'teacher': return 'Преподаватель'
      case 'student': return 'Студент'
      default: return role
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">
          Управление пользователями
        </h1>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <UserPlus className="h-4 w-4 mr-2" />
          Добавить пользователя
        </Button>
      </div>

      {/* Фильтры */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="flex items-center">
              <Search className="h-5 w-5 text-gray-400 mr-2" />
              <Input
                placeholder="Поиск по имени или email..."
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
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">Все роли</option>
                <option value="admin">Администраторы</option>
                <option value="teacher">Преподаватели</option>
                <option value="student">Студенты</option>
              </select>
            </div>
          </div>
          
          <div className="flex items-center justify-end">
            <span className="text-sm text-gray-600">
              Найдено: {filteredUsers.length} пользователей
            </span>
          </div>
        </div>
      </Card>

      {/* Список пользователей */}
      <DataLoader
        isLoading={isLoading}
        isEmpty={filteredUsers.length === 0}
        emptyMessage="Пользователи не найдены"
      >
        <div className="grid grid-cols-1 gap-6">
          {filteredUsers.map((user) => (
            <Card key={user.id} className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-start">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <Users className="h-6 w-6 text-primary-600" />
                  </div>
                  <div className="ml-4">
                    <div className="flex items-center">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {user.name}
                      </h3>
                      <span className={`ml-3 px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                        {getRoleText(user.role)}
                      </span>
                    </div>
                    <div className="flex items-center mt-1 space-x-4 text-sm text-gray-600">
                      <span className="flex items-center">
                        <Mail className="h-4 w-4 mr-1" />
                        {user.email}
                      </span>
                      {user.group && (
                        <span>{user.group}</span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500 mt-2">
                      Зарегистрирован: {new Date(user.created_at).toLocaleDateString('ru-RU')}
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col items-end space-y-2">
                  <div className="flex space-x-2">
                    <select
                      className="text-sm border rounded px-2 py-1"
                      value={user.role}
                      onChange={(e) => handleChangeRole(user.id, e.target.value)}
                    >
                      <option value="student">Студент</option>
                      <option value="teacher">Преподаватель</option>
                      <option value="admin">Администратор</option>
                    </select>
                    
                    <button
                      onClick={() => handleDeleteUser(user.id, user.name)}
                      className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      title="Удалить"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  
                  <div className="text-sm text-gray-500">
                    {user.is_active ? (
                      <span className="text-green-600">● Активен</span>
                    ) : (
                      <span className="text-red-600">● Неактивен</span>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </DataLoader>
    </div>
  )
}
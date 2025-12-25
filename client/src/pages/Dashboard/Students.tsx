import { useState, useEffect } from 'react'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Loader } from '../../components/common/Loader'
import { Users, Mail, BookOpen, Search, Filter } from 'lucide-react'

interface Student {
  id: number
  name: string
  email: string
  group: string
  essaysCount: number
  avgScore: number
  lastActivity: string
}

export default function Students() {
  const [students, setStudents] = useState<Student[]>([])
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterGroup, setFilterGroup] = useState('')

  useEffect(() => {
    // Имитация загрузки студентов
    setTimeout(() => {
      const mockStudents: Student[] = [
        {
          id: 1,
          name: 'Иванов Иван Иванович',
          email: 'ivanov@university.ru',
          group: 'ИВБО-01-21',
          essaysCount: 8,
          avgScore: 85.2,
          lastActivity: '2024-01-10',
        },
        {
          id: 2,
          name: 'Петров Петр Петрович',
          email: 'petrov@university.ru',
          group: 'ИВБО-01-21',
          essaysCount: 6,
          avgScore: 78.5,
          lastActivity: '2024-01-12',
        },
        {
          id: 3,
          name: 'Сидорова Анна Сергеевна',
          email: 'sidorova@university.ru',
          group: 'ИВБО-02-21',
          essaysCount: 10,
          avgScore: 92.3,
          lastActivity: '2024-01-14',
        },
      ]
      setStudents(mockStudents)
      setFilteredStudents(mockStudents)
      setIsLoading(false)
    }, 1000)
  }, [])

  useEffect(() => {
    let result = students
    
    if (search) {
      const searchLower = search.toLowerCase()
      result = result.filter(s =>
        s.name.toLowerCase().includes(searchLower) ||
        s.email.toLowerCase().includes(searchLower) ||
        s.group.toLowerCase().includes(searchLower)
      )
    }
    
    if (filterGroup) {
      result = result.filter(s => s.group === filterGroup)
    }
    
    setFilteredStudents(result)
  }, [search, filterGroup, students])

  const groups = Array.from(new Set(students.map(s => s.group)))

  if (isLoading) {
    return <Loader fullScreen />
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Студенты</h1>

      <Card className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="flex items-center">
              <Search className="h-5 w-5 text-gray-400 mr-2" />
              <Input
                placeholder="Поиск по имени, email или группе"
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
                value={filterGroup}
                onChange={(e) => setFilterGroup(e.target.value)}
              >
                <option value="">Все группы</option>
                {groups.map(group => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex items-center justify-end">
            <Button>
              <Users className="h-4 w-4 mr-2" />
              Добавить студента
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6">
        {filteredStudents.map((student) => (
          <Card key={student.id} className="hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-gray-900">{student.name}</h3>
                  <div className="flex items-center mt-1 space-x-4 text-sm text-gray-600">
                    <span className="flex items-center">
                      <Mail className="h-4 w-4 mr-1" />
                      {student.email}
                    </span>
                    <span className="flex items-center">
                      <BookOpen className="h-4 w-4 mr-1" />
                      {student.group}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">{student.avgScore.toFixed(1)}</div>
                <div className="text-sm text-gray-500">средний балл</div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between items-center">
                <div className="flex space-x-6 text-sm text-gray-600">
                  <div>
                    <span className="font-medium text-gray-900">{student.essaysCount}</span>
                    <span className="ml-1">работ</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Последняя активность:</span>
                    <span className="ml-2 font-medium">
                      {new Date(student.lastActivity).toLocaleDateString('ru-RU')}
                    </span>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <Button variant="secondary" size="sm">
                    Профиль
                  </Button>
                  <Button size="sm">
                    Работы
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredStudents.length === 0 && (
        <Card className="text-center py-12">
          <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Студенты не найдены</h3>
          <p className="text-gray-600">Попробуйте изменить условия поиска</p>
        </Card>
      )}
    </div>
  )
}
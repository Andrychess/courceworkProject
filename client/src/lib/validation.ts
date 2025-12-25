export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validatePassword(password: string): {
  isValid: boolean
  errors: string[]
} {
  const errors: string[] = []
  
  if (password.length < 6) {
    errors.push('Пароль должен содержать минимум 6 символов')
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Пароль должен содержать хотя бы одну заглавную букву')
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Пароль должен содержать хотя бы одну цифру')
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

export function validateAssignment(data: {
  name: string
  max_score: number
  deadline?: string
}): string[] {
  const errors: string[] = []
  
  if (!data.name.trim()) {
    errors.push('Название задания обязательно')
  }
  
  if (data.name.length > 100) {
    errors.push('Название задания не должно превышать 100 символов')
  }
  
  if (data.max_score < 0 || data.max_score > 100) {
    errors.push('Максимальный балл должен быть от 0 до 100')
  }
  
  if (data.deadline) {
    const deadlineDate = new Date(data.deadline)
    const now = new Date()
    
    if (deadlineDate < now) {
      errors.push('Срок сдачи не может быть в прошлом')
    }
  }
  
  return errors
}

export function validateEssayContent(content: string, file?: File): string[] {
  const errors: string[] = []
  
  if (!content.trim() && !file) {
    errors.push('Введите текст работы или загрузите файл')
  }
  
  if (content.length > 10000) {
    errors.push('Текст работы не должен превышать 10000 символов')
  }
  
  if (file) {
    const maxSize = 10 * 1024 * 1024 // 10MB
    const allowedExtensions = ['.txt', '.docx', '.pdf']
    const fileExt = file.name.split('.').pop()?.toLowerCase()
    
    if (file.size > maxSize) {
      errors.push('Файл слишком большой (макс. 10MB)')
    }
    
    if (!fileExt || !allowedExtensions.includes(`.${fileExt}`)) {
      errors.push('Разрешены только файлы: .txt, .docx, .pdf')
    }
  }
  
  return errors
}

// Функция для преобразования ошибок API в массив строк
export function parseApiErrors(error: any): string[] {
  if (!error.response?.data) {
    return ['Произошла неизвестная ошибка']
  }
  
  const { data } = error.response
  
  if (typeof data.detail === 'string') {
    return [data.detail]
  }
  
  if (Array.isArray(data.detail)) {
    return data.detail.map((err: any) => 
      typeof err === 'string' ? err : err.msg || 'Ошибка валидации'
    )
  }
  
  if (data.errors) {
    return Object.values(data.errors).flat() as string[]
  }
  
  return ['Произошла ошибка при выполнении запроса']
}
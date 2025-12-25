export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDateShort(date: string | Date): string {
  const now = new Date()
  const targetDate = new Date(date)
  const diffMs = now.getTime() - targetDate.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return 'Сегодня'
  } else if (diffDays === 1) {
    return 'Вчера'
  } else if (diffDays < 7) {
    return `${diffDays} дня назад`
  } else if (diffDays < 30) {
    return `${Math.floor(diffDays / 7)} недели назад`
  } else {
    return targetDate.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short'
    })
  }
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    checked_by_ai: 'bg-blue-100 text-blue-800',
    checked_by_teacher: 'bg-purple-100 text-purple-800',
    completed: 'bg-green-100 text-green-800',
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}

export function getStatusText(status: string): string {
  const texts: Record<string, string> = {
    pending: 'Ожидает проверки',
    checked_by_ai: 'Проверено ИИ',
    checked_by_teacher: 'Проверено преподавателем',
    completed: 'Завершено',
  }
  return texts[status] || status
}

export function classNames(...classes: (string | boolean)[]): string {
  return classes.filter(Boolean).join(' ')
}

// Функция для форматирования чисел с разделителями
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('ru-RU').format(num)
}

// Функция для обрезания текста с многоточием
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

// Функция для вычисления прогресса
export function calculateProgress(current: number, total: number): number {
  if (total === 0) return 0
  return Math.round((current / total) * 100)
}

// Функция для генерации уникального ID
export function generateId(): string {
  return Math.random().toString(36).substr(2, 9)
}

// Функция для безопасного парсинга JSON
export function safeJsonParse<T>(str: string, fallback: T): T {
  try {
    return JSON.parse(str) as T
  } catch {
    return fallback
  }
}

// Функция для обработки названий файлов
export function sanitizeFileName(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9а-яА-ЯёЁ._\-\s]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 100)
}

// Функция для форматирования размера файла
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Функция для валидации URL
export function isValidUrl(string: string): boolean {
  try {
    new URL(string)
    return true
  } catch (_) {
    return false
  }
}
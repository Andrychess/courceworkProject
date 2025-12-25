import { Loader } from './Loader'
import { AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from './Button'

interface DataLoaderProps {
  isLoading: boolean
  error?: string | null
  isEmpty?: boolean
  emptyMessage?: string
  onRetry?: () => void
  children: React.ReactNode
  showRetry?: boolean
  loadingText?: string
  className?: string
}

export function DataLoader({
  isLoading,
  error,
  isEmpty = false,
  emptyMessage = 'Данные не найдены',
  onRetry,
  children,
  showRetry = true,
  loadingText = 'Загрузка...',
  className = ''
}: DataLoaderProps) {
  if (isLoading) {
    return (
      <div className={`flex flex-col items-center justify-center py-12 ${className}`}>
        <Loader />
        <p className="mt-4 text-gray-600">{loadingText}</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`flex flex-col items-center justify-center py-12 ${className}`}>
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <p className="text-gray-700 mb-2">{error}</p>
        {showRetry && onRetry && (
          <Button
            variant="secondary"
            size="sm"
            onClick={onRetry}
            className="mt-2"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Попробовать снова
          </Button>
        )}
      </div>
    )
  }

  if (isEmpty) {
    return (
      <div className={`flex flex-col items-center justify-center py-12 ${className}`}>
        <AlertCircle className="h-12 w-12 text-gray-400 mb-4" />
        <p className="text-gray-600">{emptyMessage}</p>
      </div>
    )
  }

  return <>{children}</>
}

// Компонент для загрузки скелетонами
export function SkeletonLoader({
  count = 3,
  className = ''
}: {
  count?: number
  className?: string
}) {
  return (
    <div className={`space-y-4 ${className}`}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse bg-gray-200 rounded-lg p-6 space-y-3"
        >
          <div className="h-4 bg-gray-300 rounded w-3/4"></div>
          <div className="h-3 bg-gray-300 rounded w-1/2"></div>
          <div className="h-3 bg-gray-300 rounded w-2/3"></div>
        </div>
      ))}
    </div>
  )
}
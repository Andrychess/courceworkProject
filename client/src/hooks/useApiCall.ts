import { useState, useCallback } from 'react'
import toast from 'react-hot-toast'

interface UseApiCallOptions<T> {
  onSuccess?: (data: T) => void
  onError?: (error: any) => void
  successMessage?: string
  errorMessage?: string
}

interface UseApiCallReturn<T> {
  call: (apiFunction: () => Promise<T>, options?: UseApiCallOptions<T>) => Promise<T | null>
  isLoading: boolean
  error: string | null
  resetError: () => void
}

export function useApiCall<T>(): UseApiCallReturn<T> {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const call = useCallback(async (
    apiFunction: () => Promise<T>,
    options?: UseApiCallOptions<T>
  ): Promise<T | null> => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await apiFunction()

      if (options?.onSuccess) {
        options.onSuccess(result)
      }

      if (options?.successMessage) {
        toast.success(options.successMessage)
      }

      return result
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || options?.errorMessage || 'Произошла ошибка'
      setError(errorMsg)

      // Обработка 403 ошибки
      if (err.response?.status === 403) {
        toast.error('Доступ запрещен. Проверьте ваши права доступа.')
        // Перенаправление на страницу входа
        setTimeout(() => {
          localStorage.removeItem('access_token')
          window.location.href = '/login'
        }, 2000)
      }

      if (options?.onError) {
        options.onError(err)
      }

      toast.error(errorMsg)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  const resetError = useCallback(() => {
    setError(null)
  }, [])

  return { call, isLoading, error, resetError }
}

// Специализированный хук для вызовов с авторизацией
export function useAuthApiCall<T>() {
  const { call, isLoading, error, resetError } = useApiCall<T>()

  const authCall = useCallback(async (
    apiFunction: () => Promise<T>,
    options?: UseApiCallOptions<T>
  ) => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      toast.error('Требуется авторизация')
      window.location.href = '/login'
      return null
    }

    return call(apiFunction, options)
  }, [call])

  return { call: authCall, isLoading, error, resetError }
}
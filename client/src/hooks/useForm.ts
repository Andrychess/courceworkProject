import { useState, useCallback, ChangeEvent } from 'react'

interface UseFormOptions<T> {
  initialValues: T
  onSubmit: (values: T) => Promise<void> | void
  validate?: (values: T) => Record<string, string>
  onSuccess?: () => void
}

interface UseFormReturn<T> {
  values: T
  errors: Record<string, string>
  isSubmitting: boolean
  handleChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void
  handleSubmit: (e: React.FormEvent) => Promise<void>
  setFieldValue: (name: keyof T, value: any) => void
  resetForm: () => void
  setErrors: (errors: Record<string, string>) => void
}

export function useForm<T extends Record<string, any>>({
  initialValues,
  onSubmit,
  validate,
  onSuccess
}: UseFormOptions<T>): UseFormReturn<T> {
  const [values, setValues] = useState<T>(initialValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = useCallback((
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target
    
    setValues(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : Number(value)) : value
    }))
    
    // Очищаем ошибку для этого поля
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }, [errors])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Валидация
    if (validate) {
      const validationErrors = validate(values)
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors)
        return
      }
    }
    
    setIsSubmitting(true)
    
    try {
      await onSubmit(values)
      onSuccess?.()
    } catch (error) {
      console.error('Form submission error:', error)
    } finally {
      setIsSubmitting(false)
    }
  }, [values, onSubmit, validate, onSuccess])

  const setFieldValue = useCallback((name: keyof T, value: any) => {
    setValues(prev => ({
      ...prev,
      [name]: value
    }))
  }, [])

  const resetForm = useCallback(() => {
    setValues(initialValues)
    setErrors({})
  }, [initialValues])

  return {
    values,
    errors,
    isSubmitting,
    handleChange,
    handleSubmit,
    setFieldValue,
    resetForm,
    setErrors
  }
}

// Специализированные хуки для конкретных форм

export function useAssignmentForm(initialValues: any, onSubmit: any) {
  const validate = useCallback((values: any) => {
    const errors: Record<string, string> = {}
    
    if (!values.name.trim()) {
      errors.name = 'Название задания обязательно'
    }
    
    if (values.name.length > 100) {
      errors.name = 'Название не должно превышать 100 символов'
    }
    
    if (values.max_score < 0 || values.max_score > 100) {
      errors.max_score = 'Максимальный балл должен быть от 0 до 100'
    }
    
    if (values.deadline) {
      const deadlineDate = new Date(values.deadline)
      if (deadlineDate < new Date()) {
        errors.deadline = 'Срок сдачи не может быть в прошлом'
      }
    }
    
    return errors
  }, [])

  return useForm({
    initialValues,
    onSubmit,
    validate
  })
}

export function useEssayForm(initialValues: any, onSubmit: any) {
  const validate = useCallback((values: any) => {
    const errors: Record<string, string> = {}
    
    if (!values.assignment_id) {
      errors.assignment_id = 'Выберите задание'
    }
    
    if (!values.title.trim()) {
      errors.title = 'Название работы обязательно'
    }
    
    if (values.title.length > 200) {
      errors.title = 'Название не должно превышать 200 символов'
    }
    
    return errors
  }, [])

  return useForm({
    initialValues,
    onSubmit,
    validate
  })
}
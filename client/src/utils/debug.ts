// Утилита для отладки запросов
export const debugRequest = async (url: string, options: any) => {
  console.log('Debug request to:', url)
  console.log('Request options:', JSON.stringify(options, null, 2))
  
  try {
    const response = await fetch(url, options)
    console.log('Response status:', response.status)
    console.log('Response headers:', Object.fromEntries(response.headers.entries()))
    
    const text = await response.text()
    console.log('Response body:', text)
    
    try {
      return JSON.parse(text)
    } catch {
      return text
    }
  } catch (error) {
    console.error('Request failed:', error)
    throw error
  }
}

// Временная функция регистрации для тестирования
export const testRegistration = async (userData: any) => {
  const testData = {
    full_name: userData.full_name,
    email: userData.email,
    password: userData.password,
    role: userData.role,
    group: userData.group,
    is_active: true
  }
  
  console.log('Testing registration with:', testData)
  
  // Пробуем разные форматы
  const formats = [
    { 
      name: 'JSON',
      body: JSON.stringify(testData),
      headers: { 'Content-Type': 'application/json' }
    },
    {
      name: 'FormData',
      body: (() => {
        const formData = new FormData()
        Object.entries(testData).forEach(([key, value]) => {
          if (value !== undefined) {
            formData.append(key, String(value))
          }
        })
        return formData
      })(),
      headers: {}
    },
    {
      name: 'x-www-form-urlencoded',
      body: new URLSearchParams(testData as any).toString(),
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    }
  ]
  
  for (const format of formats) {
    console.log(`\nTrying ${format.name} format...`)
    try {
      const response = await debugRequest('/api/auth/register', {
        method: 'POST',
        headers: format.headers,
        body: format.body
      })
      console.log(`${format.name} format success:`, response)
      return response
    } catch (error) {
      console.log(`${format.name} format failed:`, error)
    }
  }
  
  throw new Error('All registration formats failed')
}
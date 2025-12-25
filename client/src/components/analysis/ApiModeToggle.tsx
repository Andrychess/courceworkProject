// src/components/analysis/ApiModeToggle.tsx
import { useState } from 'react'
import { Button } from '../common/Button'
import { Server, Cpu, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'

export function ApiModeToggle() {
  const [mode, setMode] = useState<'real' | 'mock'>(
    localStorage.getItem('api_mode') === 'mock' ? 'mock' : 'real'
  )
  const [isSwitching, setIsSwitching] = useState(false)
  
  const toggleMode = async () => {
    setIsSwitching(true)
    
    // Имитация задержки при переключении
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const newMode = mode === 'real' ? 'mock' : 'real'
    setMode(newMode)
    localStorage.setItem('api_mode', newMode)
    
    toast.success(
      newMode === 'mock' 
        ? 'Переключено на демонстрационный режим (имитаторы)' 
        : 'Переключено на режим реального API',
      { duration: 2000 }
    )
    
    setIsSwitching(false)
  }
  
  return (
    <div className="fixed bottom-4 right-4 z-40">
      <Button
        onClick={toggleMode}
        variant={mode === 'mock' ? 'secondary' : 'primary'}
        size="sm"
        className="flex items-center shadow-lg"
        disabled={isSwitching}
      >
        {isSwitching ? (
          <RefreshCw className="h-4 w-4 animate-spin mr-2" />
        ) : mode === 'mock' ? (
          <Cpu className="h-4 w-4 mr-2" />
        ) : (
          <Server className="h-4 w-4 mr-2" />
        )}
        {mode === 'mock' ? 'Демо-режим' : 'Реальный API'}
      </Button>
      
      <div className="text-xs text-gray-500 mt-1 text-center">
        {mode === 'mock' ? 'Используются имитаторы' : 'Подключено к серверу'}
      </div>
    </div>
  )
}
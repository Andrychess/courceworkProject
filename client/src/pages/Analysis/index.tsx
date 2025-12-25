// src/pages/Analysis/index.tsx - ОБНОВЛЕННАЯ ВЕРСИЯ
import { useState, useCallback } from 'react'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Textarea } from '../../components/common/Textarea'
import { Select } from '../../components/common/Select'
import { Loader } from '../../components/common/Loader'
import { BarChart3, Brain, Zap, History, FileText } from 'lucide-react'
import { analysisApi } from '../../api/analysis'
import { useApiCall } from '../../hooks/useApiCall'
import { ResultVisualization } from '../../components/analysis/ResultVisualization'
import { ApiModeToggle } from '../../components/analysis/ApiModeToggle'
import { AnalysisHistory } from '../../components/analysis/AnalysisHistory'
import toast from 'react-hot-toast'
import { adaptAnalysisResponse } from "../../utils/apiAdapters";


export default function Analysis() {
  const [text, setText] = useState('')
  const [courseTopic, setCourseTopic] = useState('')
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [classificationResult, setClassificationResult] = useState<any>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [activeTab, setActiveTab] = useState<'analysis' | 'history' | 'classification'>('analysis')
  const [selectedEssayContent, setSelectedEssayContent] = useState('')

  const { call: analyzeText, isLoading: isAnalyzingText } = useApiCall<any>()
  const { call: classifyText, isLoading: isClassifyingText } = useApiCall<any>()

  const courseTopics = [
    { value: '', label: 'Не выбрано' },
    { value: 'nlp', label: 'Обработка естественного языка' },
    { value: 'programming', label: 'Программирование' },
    { value: 'literature', label: 'Литература' },
    { value: 'history', label: 'История' },
    { value: 'science', label: 'Наука' },
    { value: 'business', label: 'Бизнес' },
  ]

  const sampleTexts = [
    'Прпеодаватель объянил новый матеиал на лекции.',
    'Я хочу купить яблоки,груши и бананы в магазине.',
    'Текст без абзацев. Всё в одной куче. Трудно читать.',
    'Сегодня солнечная погода. Я планирую пойти на прогулку в парк.',
  ]

  const handleAnalyze = async () => {
    if (!text.trim()) {
      toast.error('Введите текст для анализа')
      return
    }

    setIsAnalyzing(true)
    setAnalysisResult(null)
    setClassificationResult(null)

    try {
      const [analysis, classification] = await Promise.all([
        analyzeText(() => analysisApi.analyzeText(text, courseTopic)),
        classifyText(() => analysisApi.classifyText(text, courseTopic))
      ])

      if (analysis) {
        setAnalysisResult(analysis)
      }

      if (classification) {
        setClassificationResult(classification)
      }

      toast.success('Анализ завершен!')
    } catch (error) {
      toast.error('Ошибка анализа текста')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSelectEssay = useCallback((essayId: number, content: string) => {
    setText(content)
    setSelectedEssayContent(content)
    setActiveTab('analysis')
    toast.success('Текст загружен из истории')
  }, [])

  const handleUseSample = (sample: string) => {
    setText(sample)
  }

  const handleClear = () => {
    setText('')
    setAnalysisResult(null)
    setClassificationResult(null)
    setCourseTopic('')
  }

  const testAdaptation = async () => {
  const token = localStorage.getItem('access_token')
  const testText = 'Прпеодаватель объянил новый матеиал.'
  
  try {
    // Тест анализа
    const analysisRes = await fetch('/api/analysis/analyze-text', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ text: testText })
    })
    
    const analysisData = await analysisRes.json()
    const adaptedAnalysis = adaptAnalysisResponse(analysisData)
    
    console.log('🧪 ТЕСТ АДАПТАЦИИ:')
    console.log('Исходные данные:', analysisData)
    console.log('Адаптированные:', adaptedAnalysis)
    console.log('Overall score:', adaptedAnalysis.overall_score)
    console.log('Есть ли баллы?', adaptedAnalysis.overall_score > 0 ? '✅ ДА' : '❌ НЕТ')
    
    toast.success(`Тест адаптера: балл = ${adaptedAnalysis.overall_score}`)
    
  } catch (error) {
    console.error('Ошибка теста:', error)
    toast.error('Ошибка теста адаптера')
  }
}



  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">
        Анализ текста
      </h1>

      {/* Вкладки */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('analysis')}
            className={`
              py-2 px-1 border-b-2 font-medium text-sm
              ${activeTab === 'analysis'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }
            `}
          >
            <div className="flex items-center">
              <BarChart3 className="h-4 w-4 mr-2" />
              Анализ текста
            </div>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`
              py-2 px-1 border-b-2 font-medium text-sm
              ${activeTab === 'history'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }
            `}
          >
            <div className="flex items-center">
              <History className="h-4 w-4 mr-2" />
              История проверок
            </div>
          </button>

          <button
            onClick={() => setActiveTab('classification')}
            className={`
              py-2 px-1 border-b-2 font-medium text-sm
              ${activeTab === 'classification'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }
            `}
          >
            <div className="flex items-center">
              <Brain className="h-4 w-4 mr-2" />
              Классификация
            </div>
          </button>
        </nav>
      </div>

      {/* Содержимое вкладок */}
      {activeTab === 'analysis' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card title="Введите текст для анализа">
              <div className="space-y-4">
                {selectedEssayContent && (
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center">
                      <FileText className="h-4 w-4 text-blue-600 mr-2" />
                      <span className="text-sm text-blue-700">
                        Загружено из истории проверок
                      </span>
                      <button
                        onClick={() => setSelectedEssayContent('')}
                        className="ml-auto text-blue-500 hover:text-blue-700 text-sm"
                      >
                        Скрыть
                      </button>
                    </div>
                  </div>
                )}

                <Textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Введите текст для анализа..."
                  rows={12}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Тема курса (опционально)
                    </label>
                    <Select
                      value={courseTopic}
                      onChange={(e) => setCourseTopic(e.target.value)}
                      options={courseTopics}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Примеры текстов:
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {sampleTexts.map((sample, index) => (
                        <button
                          key={index}
                          onClick={() => handleUseSample(sample)}
                          className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors"
                        >
                          Пример {index + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                  <Button
                    variant="secondary"
                    onClick={handleClear}
                    disabled={!text.trim() && !analysisResult}
                  >
                    Очистить
                  </Button>

                  <div className="flex space-x-3">
                    <Button
                      variant="secondary"
                      onClick={() => setActiveTab('history')}
                    >
                      <History className="h-4 w-4 mr-2" />
                      История
                    </Button>

                    <Button
                      onClick={handleAnalyze}
                      disabled={!text.trim() || isAnalyzing}
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader size="sm" />
                          <span className="ml-2">Анализ...</span>
                        </>
                      ) : (
                        <>
                          <BarChart3 className="h-4 w-4 mr-2" />
                          Проанализировать
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div>
            <AnalysisHistory onSelectEssay={handleSelectEssay} />
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <AnalysisHistory onSelectEssay={handleSelectEssay} limit={20} />
          </div>

          <Card title="Информация">
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-medium text-blue-900 mb-2">Как использовать</h3>
                <ul className="text-sm text-blue-700 space-y-2">
                  <li>• Выберите работу из списка слева</li>
                  <li>• Нажмите на работу или кнопку "Просмотреть"</li>
                  <li>• Текст автоматически загрузится в анализатор</li>
                  <li>• Нажмите "Проанализировать" для повторного анализа</li>
                </ul>
              </div>

              <div className="p-4 bg-green-50 rounded-lg">
                <h3 className="font-medium text-green-900 mb-2">Статусы работ</h3>
                <div className="space-y-2 text-sm text-green-700">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                    <span>Ожидает проверки</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                    <span>Проверено ИИ</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
                    <span>Проверено преподавателем</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'classification' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ... существующий код классификации ... */}
        </div>
      )}

      {/* Результаты анализа */}
      {(analysisResult || classificationResult) && activeTab === 'analysis' && (
        <div className="mt-6">
          <ResultVisualization
            analysis={analysisResult}
            classification={classificationResult}
          />
        </div>
      )}
      <Button onClick={testAdaptation} variant="secondary">
        🧪 Тест адаптера
      </Button>
      {/* Переключатель режима API */}
      <ApiModeToggle />
    </div>
  )
}
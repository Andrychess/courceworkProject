import { useState } from 'react'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Textarea } from '../../components/common/Textarea'
import { Loader } from '../../components/common/Loader'
import { Brain, AlertTriangle, TrendingUp } from 'lucide-react' // Убрал BarChart, так как он не используется

export default function Classification() {
  const [text, setText] = useState('')
  const [isClassifying, setIsClassifying] = useState(false)
  const [result, setResult] = useState<any>(null)

  const sampleTexts = [
    'Прпеодаватель объянил новый матеиал на лекции.',
    'Я хочу купить яблоки,груши и бананы в магазине.',
    'Текст без абзацев. Всё в одной куче. Трудно читать.',
    'Сегодня солнечная погода. Я планирую пойти на прогулку в парк.',
  ]

  const handleClassify = async () => {
    if (!text.trim()) {
      alert('Введите текст для классификации')
      return
    }

    setIsClassifying(true)
    
    // Имитация классификации
    setTimeout(() => {
      setResult({
        predicted_problem: 'орфография_medium',
        problem_type: 'орфография',
        severity: 'medium',
        confidence: 0.85,
        probabilities: {
          'орфография_high': 0.15,
          'орфография_medium': 0.85,
          'орфография_low': 0.05,
          'нет_проблем': 0.05,
        },
        feature_importance: {
          'spelling_errors': 0.45,
          'word_count': 0.15,
          'avg_sentence_length': 0.12,
          'punctuation_errors': 0.10,
          'lexical_diversity': 0.08,
          'paragraph_count': 0.05,
          'capitalization_errors': 0.03,
          'bureaucratic_words_count': 0.02,
        },
        top_features: [
          ['spelling_errors', 0.45],
          ['word_count', 0.15],
          ['avg_sentence_length', 0.12],
        ],
        tree_structure: 'text text text text text text text text...',
      })
      setIsClassifying(false)
    }, 1500)
  }

  const handleUseSample = (sample: string) => {
    setText(sample)
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-red-600 bg-red-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-blue-600 bg-blue-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getProblemTypeText = (type: string) => {
    const types: Record<string, string> = {
      'орфография': 'Орфографические ошибки',
      'пунктуация': 'Пунктуационные ошибки',
      'структура': 'Проблемы структуры',
      'стиль': 'Стилистические проблемы',
      'лексика': 'Лексические проблемы',
      'связность': 'Проблемы связности',
      'нет_проблем': 'Проблем не обнаружено',
    }
    return types[type] || type
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Классификация проблем текста</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card title="Введите текст для классификации">
            <div className="space-y-4">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Введите текст для классификации проблем..."
                rows={10}
              />
              
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Примеры текстов:</p>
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

              <div className="flex justify-end">
                <Button
                  onClick={handleClassify}
                  disabled={!text.trim() || isClassifying}
                >
                  {isClassifying ? (
                    <>
                      <Loader size="sm" />
                      <span className="ml-2">Классификация...</span>
                    </>
                  ) : (
                    <>
                      <Brain className="h-4 w-4 mr-2" />
                      Классифицировать
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div>
          <Card title="Информация о дереве решений">
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center mb-2">
                  <Brain className="h-5 w-5 text-blue-600 mr-2" />
                  <h3 className="font-medium text-blue-900">Дерево решений</h3>
                </div>
                <p className="text-sm text-blue-700">
                  Классификатор на основе дерева решений для определения проблем в тексте.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Обучен</span>
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                    Да
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Количество признаков</span>
                  <span className="font-medium">10</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Количество классов</span>
                  <span className="font-medium">18</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Максимальная глубина</span>
                  <span className="font-medium">8</span>
                </div>
              </div>

              <Button variant="secondary" fullWidth>
                <TrendingUp className="h-4 w-4 mr-2" />
                Переобучить модель
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {result && (
        <div className="mt-6">
          <Card title="Результаты классификации">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Основная информация</h3>
                
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Проблема:</span>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getSeverityColor(result.severity)}`}>
                        {getProblemTypeText(result.problem_type)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>Уровень серьезности:</span>
                      <span className="font-medium capitalize">{result.severity}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>Уверенность:</span>
                      <span className="font-medium">{(result.confidence * 100).toFixed(1)}%</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Вероятности классов:</h4>
                    <div className="space-y-2">
                      {Object.entries(result.probabilities)
                        .sort((a, b) => {
                          // Явно указываем типы
                          const probA = a[1] as number;
                          const probB = b[1] as number;
                          return probB - probA;
                        })
                        .map(([problem, prob]) => (
                          <div key={problem} className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">{problem}</span>
                            <div className="flex items-center">
                              <div className="w-32 bg-gray-200 rounded-full h-2 mr-2">
                                <div
                                  className="bg-primary-500 h-2 rounded-full"
                                  style={{ width: `${(prob as number) * 100}%` }}
                                />
                              </div>
                              <span className="text-sm font-medium w-12 text-right">
                                {((prob as number) * 100).toFixed(1)}%
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Важность признаков</h3>
                
                <div className="space-y-3">
                  {result.top_features.map(([feature, importance]: [string, number], index: number) => (
                    <div key={feature} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center">
                          <span className="font-medium text-gray-900">
                            {index + 1}. {feature}
                          </span>
                        </div>
                        <span className="text-sm font-medium">{(importance * 100).toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-500 h-2 rounded-full"
                          style={{ width: `${importance * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                  <div className="flex items-start">
                    <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-900">Рекомендация</h4>
                      <p className="text-sm text-yellow-700 mt-1">
                        {result.problem_type === 'нет_проблем'
                          ? 'Текст не содержит значимых проблем. Продолжайте в том же духе!'
                          : `Рекомендуется обратить внимание на ${getProblemTypeText(result.problem_type).toLowerCase()}.`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
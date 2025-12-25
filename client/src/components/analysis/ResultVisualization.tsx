// src/components/analysis/ResultVisualization.tsx - ИСПРАВЛЕННАЯ ВЕРСИЯ
import { AnalysisResult, ClassificationResult } from '../../types'
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  PieChart, Pie, Cell
} from 'recharts'
import { AlertCircle, CheckCircle, TrendingUp, Brain } from 'lucide-react'
import { Card } from '../common/Card'

interface ResultVisualizationProps {
  analysis: AnalysisResult | null
  classification?: ClassificationResult | null
}

export function ResultVisualization({ analysis, classification }: ResultVisualizationProps) {
  // Проверяем что analysis существует
  if (!analysis) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">Нет данных для отображения</p>
      </div>
    )
  }
  
  // Подготовка данных для графиков
  const moduleData = analysis.modules ? Object.entries(analysis.modules).map(([name, data]) => ({
    name: name === 'grammar' ? 'Грамматика' :
           name === 'structure' ? 'Структура' :
           name === 'style' ? 'Стиль' : 'Релевантность',
    score: data?.score || 0,
    issues: data?.issues_count || 0,
    maxScore: 100
  })) : []
  
  const radarData = analysis.modules ? Object.entries(analysis.modules).map(([name, data]) => ({
    subject: name === 'grammar' ? 'Грамматика' :
             name === 'structure' ? 'Структура' :
             name === 'style' ? 'Стиль' : 'Релевантность',
    A: data?.score || 0,
    fullMark: 100
  })) : []
  
  const issueData = analysis.modules ? Object.entries(analysis.modules).map(([name, data]) => ({
    name: name === 'grammar' ? 'Грамматика' :
           name === 'structure' ? 'Структура' :
           name === 'style' ? 'Стиль' : 'Релевантность',
    value: data?.issues_count || 0
  })) : []
  
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']
  
  return (
    <div className="space-y-8">
      {/* Общий балл */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full mb-4">
          <div className="text-center">
            <div className="text-4xl font-bold text-primary-700">
              {(analysis.overall_score || 0).toFixed(1)}
            </div>
            <div className="text-sm text-primary-600">из 100</div>
          </div>
        </div>
        <p className="text-lg font-medium text-gray-900">Общая оценка</p>
        <p className="text-sm text-gray-600">
          {analysis.overall_score >= 90 ? 'Отлично!' :
           analysis.overall_score >= 70 ? 'Хорошо' :
           analysis.overall_score >= 50 ? 'Удовлетворительно' : 'Требует доработки'}
        </p>
      </div>
      
      {/* Графики - показываем только если есть данные */}
      {moduleData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Столбчатая диаграмма */}
          <Card>
            <h3 className="font-medium text-gray-900 mb-4">Оценка по модулям</h3>
            <div className="h-64">
              <BarChart width={400} height={250} data={moduleData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="score" name="Баллы" fill="#4F46E5" />
                <Bar dataKey="issues" name="Проблемы" fill="#EF4444" />
              </BarChart>
            </div>
          </Card>
          
          {/* Радарная диаграмма */}
          <Card>
            <h3 className="font-medium text-gray-900 mb-4">Профиль навыков</h3>
            <div className="h-64">
              <RadarChart outerRadius={90} width={400} height={250} data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                <Radar name="Оценка" dataKey="A" stroke="#4F46E5" fill="#4F46E5" fillOpacity={0.6} />
                <Tooltip />
              </RadarChart>
            </div>
          </Card>
        </div>
      )}
      
      {/* Информация о проблемах */}
      {issueData.length > 0 && (
        <Card>
          <h3 className="font-medium text-gray-900 mb-4">Распределение проблем</h3>
          <div className="h-64">
            <PieChart width={400} height={250}>
              <Pie
                data={issueData}
                cx={200}
                cy={120}
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {issueData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </div>
        </Card>
      )}
      
      {/* Детали по модулям */}
      {analysis.modules && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(analysis.modules).map(([moduleName, moduleData]) => (
            <Card key={moduleName}>
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium text-gray-900 capitalize">
                  {moduleName === 'grammar' ? 'Грамматика' :
                   moduleName === 'structure' ? 'Структура' :
                   moduleName === 'style' ? 'Стиль' : 'Релевантность'}
                </h4>
                <span className={`text-lg font-semibold ${
                  (moduleData?.score || 0) >= 90 ? 'text-green-600' :
                  (moduleData?.score || 0) >= 70 ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {moduleData?.score || 0}
                </span>
              </div>
              
              <div className="mb-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      (moduleData?.score || 0) >= 90 ? 'bg-green-500' :
                      (moduleData?.score || 0) >= 70 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${moduleData?.score || 0}%` }}
                  />
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {moduleData?.issues_count || 0} проблем
                </div>
              </div>
              
              {moduleData?.issues && moduleData.issues.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">Проблемы:</p>
                  {moduleData.issues.slice(0, 2).map((issue, idx) => (
                    <div key={idx} className="text-sm p-2 bg-gray-50 rounded">
                      <div className="flex items-start">
                        <AlertCircle className="h-4 w-4 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="font-medium">{issue.type}</p>
                          <p className="text-gray-600">{issue.message}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
      
      {/* Классификация (если есть) */}
      {classification && (
        <Card>
          <div className="flex items-center mb-4">
            <Brain className="h-5 w-5 text-purple-600 mr-2" />
            <h3 className="font-medium text-gray-900">Анализ деревом решений</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="p-4 bg-gray-50 rounded-lg mb-4">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Основная проблема:</span>
                  <span className="font-medium capitalize">
                    {classification.problem_type?.replace('_', ' ') || 'неизвестно'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Уровень серьезности:</span>
                  <span className={`font-medium px-2 py-1 rounded text-xs ${
                    classification.severity === 'high' ? 'bg-red-100 text-red-800' :
                    classification.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {classification.severity === 'high' ? 'Высокий' :
                     classification.severity === 'medium' ? 'Средний' : 'Низкий'}
                  </span>
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-gray-600">Уверенность модели:</span>
                  <span className="font-medium">
                    {((classification.confidence || 0) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Вероятности проблем:</h4>
              <div className="space-y-2">
                {classification.probabilities && Object.entries(classification.probabilities)
                  .sort(([, a], [, b]) => (b as number) - (a as number))
                  .map(([problem, prob]) => (
                    <div key={problem} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 capitalize">
                        {problem.replace('_', ' ')}
                      </span>
                      <div className="flex items-center">
                        <div className="w-32 bg-gray-200 rounded-full h-2 mr-2">
                          <div
                            className="bg-purple-500 h-2 rounded-full"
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
        </Card>
      )}
      
      {/* Рекомендации */}
      {analysis.recommendations && analysis.recommendations.length > 0 && (
        <Card>
          <h3 className="font-medium text-gray-900 mb-4">Рекомендации для улучшения</h3>
          <div className="space-y-3">
            {analysis.recommendations.map((rec, index) => (
              <div key={index} className="flex items-start p-3 bg-blue-50 rounded-lg">
                <TrendingUp className="h-5 w-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-800">{rec}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
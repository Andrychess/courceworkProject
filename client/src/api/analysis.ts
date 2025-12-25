// src/api/analysis.ts - ИСПРАВЛЕННАЯ ВЕРСИЯ
import { api } from './axios'
import { MockAnalysisService } from './mock/mockAnalysis'
import type {
  AnalysisResult,
  ClassificationResult,
  SystemStats,
  Revision,
  ModuleAnalysis,
  EssayIssue
} from '../types'

import { debugApiResponse} from '../utils/apiAdapters'

// Интерфейсы для специфических ответов
interface QuickAnalyzeResponse {
  overall_score: number
  main_issues: string[]
  recommendations: string[]
}

interface RetrainResponse {
  success: boolean
  message: string
  accuracy?: number
  training_time?: number
}

// Интерфейс для полного анализа эссе с бэкенда
export interface FullEssayAnalysis {
  essay: {
    id_essay: number
    title_essay: string
    content_essay: string
    word_count: number
    verification_status: string
    dispatch_date: string
    id_assignment: number
    id_user: number
    file_path?: string
    created_at: string
  }
  analysis: AnalysisResult
  revision?: Revision
  module_analyses?: ModuleAnalysis[]
  essay_issues?: EssayIssue[]
}

// Вспомогательная функция для адаптации ответов API
function adaptAnalysisResponse(data: any): AnalysisResult {
  console.log('🔧 Адаптация ответа анализа:', data)
  
  // Вариант 1: данные в поле "analysis"
  if (data && data.analysis && data.analysis.overall_score !== undefined) {
    console.log('✅ Данные в поле "analysis"')
    return data.analysis
  }
  
  // Вариант 2: данные в поле "result"
  if (data && data.result && data.result.overall_score !== undefined) {
    console.log('✅ Данные в поле "result"')
    return data.result
  }
  
  // Вариант 3: данные уже в корне
  if (data && data.overall_score !== undefined) {
    console.log('✅ Данные уже в корне')
    return data
  }
  
  // Вариант 4: пустой результат
  console.warn('⚠️ Не удалось найти данные анализа')
  return {
    overall_score: 0,
    modules: {},
    issues_count: 0,
    detailed_issues: [],
    recommendations: []
  }
}

function adaptClassificationResponse(data: any): ClassificationResult {
  console.log('🔧 Адаптация ответа классификации:', data)
  
  // Вариант 1: данные в поле "classification"
  if (data && data.classification) {
    console.log('✅ Данные классификации в поле "classification"')
    return data.classification
  }
  
  // Вариант 2: данные уже в корне
  if (data && data.predicted_problem !== undefined) {
    console.log('✅ Данные классификации уже в корне')
    return data
  }
  
  // Вариант 4: пустой результат
  console.warn('⚠️ Не удалось найти данные классификации')
  return {
    predicted_problem: 'нет_проблем',
    problem_type: 'нет_проблем',
    severity: 'low',
    confidence: 0,
    probabilities: {},
    feature_importance: {},
    top_features: []
  }
}

export const analysisApi = {
  // Анализ произвольного текста
  analyzeText: async (text: string, courseTopic?: string): Promise<AnalysisResult> => {
    const useMock = localStorage.getItem('api_mode') === 'mock' ||
                    import.meta.env.VITE_USE_MOCK_API === 'true'
    
    if (useMock) {
      console.log('🔍 Используем имитатор для анализа текста')
      return MockAnalysisService.analyzeText(text, courseTopic)
    }
    
    try {
      console.log('📤 Отправка запроса на анализ текста:', {
        textLength: text.length,
        courseTopic
      })
      
      const response = await api.post('/analysis/analyze-text', {
        text,
        course_topic: courseTopic
      })
      
      console.log('📥 Получен ответ от анализа текста:', response.data)
      debugApiResponse(response.data, '/analysis/analyze-text')
      
      // Используем универсальный адаптер
      return adaptAnalysisResponse(response.data)
      
    } catch (error: any) {
      console.error('Ошибка анализа текста, используем имитатор:', error)
      
      if (error.response?.status === 404 || error.response?.status >= 500) {
        localStorage.setItem('api_mode', 'mock')
        console.warn('⚠️ Автоматическое переключение на демо-режим')
      }
      
      return MockAnalysisService.analyzeText(text, courseTopic)
    }
  },
  
  // Классификация текста с деревом решений
   classifyText: async (text: string, courseTopic?: string): Promise<ClassificationResult> => {
    const useMock = localStorage.getItem('api_mode') === 'mock' ||
                    import.meta.env.VITE_USE_MOCK_API === 'true'
    
    if (useMock) {
      console.log('🌳 Используем имитатор для классификации')
      return MockAnalysisService.classifyText(text, courseTopic)
    }
    
    try {
      console.log('📤 Отправка запроса на классификацию:', {
        textLength: text.length,
        courseTopic
      })
      
      const response = await api.post('/classification/decision-tree/classify', {
        text,
        course_topic: courseTopic
      })
      
      console.log('📥 Получен ответ от классификации:', response.data)
      debugApiResponse(response.data, '/classification/decision-tree/classify')
      
      // Используем универсальный адаптер
      return adaptClassificationResponse(response.data)
      
    } catch (error: any) {
      console.error('Ошибка классификации, используем имитатор:', error)
      return MockAnalysisService.classifyText(text, courseTopic)
    }
  },
  
  // Полный анализ эссе (сохранение в БД)
  analyzeEssay: async (
    essayData: {
        id_assignment: number
        id_user: number
        title_essay: string
        content_essay: string
        file_path?: string
    }
  ): Promise<FullEssayAnalysis> => {
    const useMock = localStorage.getItem('api_mode') === 'mock' ||
                    import.meta.env.VITE_USE_MOCK_API === 'true'
    
    if (useMock) {
      console.log('📝 Используем имитатор для полного анализа эссе')
      
      // Имитация сохранения в БД и анализа
      const mockEssay = {
        id_essay: Math.floor(Math.random() * 1000) + 1000,
        ...essayData,
        word_count: essayData.content_essay.split(/\s+/).length,
        verification_status: 'checked_by_ai',
        dispatch_date: new Date().toISOString(),
        created_at: new Date().toISOString() // ДОБАВЛЯЕМ created_at
      }
      try {
      const response = await api.post<FullEssayAnalysis>('/essays/analyze', essayData)
      console.log('📥 Получен ответ полного анализа эссе:', response.data)
      
      // Адаптируем вложенный анализ если нужно
      if (response.data.analysis) {
        const adaptedAnalysis = adaptAnalysisResponse(response.data.analysis)
        return {
          ...response.data,
          analysis: adaptedAnalysis
        }
      }
      
      return response.data
        } catch (error: any) {
        console.error('Ошибка полного анализа эссе:', error)
        throw error
        }
      
      const [analysis, classification] = await Promise.all([
        MockAnalysisService.analyzeText(essayData.content_essay),
        MockAnalysisService.classifyText(essayData.content_essay)
      ])
      
      // Имитация ревизии
      const revision: Revision = {
        id_revision: Math.floor(Math.random() * 1000) + 2000,
        id_essay: mockEssay.id_essay,
        point_ai: analysis.overall_score,
        revision_date: new Date().toISOString(),
        status_revision: 'checked_by_ai',
        created_at: new Date().toISOString()
      }
      
      // Имитация модульных анализов
      const module_analyses: ModuleAnalysis[] = Object.entries(analysis.modules).map(([type, data], idx) => ({
        id_moduleanalysis: Math.floor(Math.random() * 1000) + 3000 + idx,
        id_revision: revision.id_revision,
        module_type: type,
        module_score: data.score,
        issues_count: data.issues_count,
        analysis_details: data.details || {},
        created_at: new Date().toISOString()
      }))
      
      // Имитация проблем
      const essay_issues: EssayIssue[] = []
      let issueId = 4000
      Object.entries(analysis.modules).forEach(([module, data]) => {
        data.issues.forEach((issue, idx) => {
          essay_issues.push({
            id_issue: issueId++,
            id_essay: mockEssay.id_essay,
            id_moduleanalysis: module_analyses.find(m => m.module_type === module)?.id_moduleanalysis || 0,
            module_type: module,
            issue_type: issue.type,
            issue_message: issue.message,
            severity: issue.severity,
            suggestion: issue.message.includes('→')
              ? `Исправьте: ${issue.message.split('→')[1].trim()}`
              : 'Проверьте эту часть текста',
            created_at: new Date().toISOString()
          })
        })
      })
      
      return {
        essay: mockEssay,
        analysis,
        revision,
        module_analyses,
        essay_issues
      }
    }
    
    try {
      const { data } = await api.post<FullEssayAnalysis>('/essays/analyze', essayData)
      console.log('📥 Получен ответ полного анализа эссе:', data)
      return data
    } catch (error: any) {
      console.error('Ошибка полного анализа эссе:', error)
      throw error
    }
  },
  
  // Анализ уже существующего эссе
  analyzeExistingEssay: async (essayId: number): Promise<FullEssayAnalysis> => {
    const useMock = localStorage.getItem('api_mode') === 'mock' ||
                    import.meta.env.VITE_USE_MOCK_API === 'true'
    
    if (useMock) {
      console.log('🔍 Используем имитатор для анализа существующего эссе')
      
      // Имитация получения эссе из БД
      const mockEssay = {
        id_essay: essayId,
        title_essay: 'Тестовое эссе',
        content_essay: 'Прпеодаватель объянил новый матеиал на лекции...',
        word_count: 150,
        verification_status: 'pending',
        dispatch_date: new Date().toISOString(),
        id_assignment: 1, // ДОБАВЛЯЕМ обязательные поля
        id_user: 1,
        created_at: new Date().toISOString() // ДОБАВЛЯЕМ created_at
      }
      
      const analysis = await MockAnalysisService.analyzeText(mockEssay.content_essay)
      
      return {
        essay: mockEssay,
        analysis
      }
    }
    
    try {
      const { data } = await api.post<FullEssayAnalysis>(`/essays/${essayId}/analyze`)
      console.log('📥 Получен ответ анализа существующего эссе:', data)
      
      // Адаптируем данные, если нужно
      if (data.analysis && typeof data.analysis === 'object') {
        return data
      }
      
      // Если анализ в другой структуре
      return {
        essay: data.essay || data,
        analysis: adaptAnalysisResponse(data)
      }
    } catch (error: any) {
      console.error('Ошибка анализа существующего эссе:', error)
      throw error
    }
  },
  
  // Получение истории проверок эссе
  getEssayRevisions: async (essayId: number): Promise<Revision[]> => {
    const useMock = localStorage.getItem('api_mode') === 'mock' ||
                    import.meta.env.VITE_USE_MOCK_API === 'true'
    
    if (useMock) {
      console.log('📚 Используем имитатор для получения истории проверок')
      
      // Имитация ревизий
      return [
        {
          id_revision: 1001,
          id_essay: essayId,
          point_ai: 82.5,
          point_teacher: 85.0,
          feedback_text: 'Хорошая работа, но нужно обратить внимание на орфографию',
          revision_date: '2024-01-15T10:30:00Z',
          status_revision: 'checked_by_teacher',
          created_at: '2024-01-15T10:30:00Z'
        },
        {
          id_revision: 1002,
          id_essay: essayId,
          point_ai: 78.0,
          revision_date: '2024-01-14T15:45:00Z',
          status_revision: 'checked_by_ai',
          created_at: '2024-01-14T15:45:00Z'
        }
      ]
    }
    
    try {
      const { data } = await api.get<Revision[]>(`/essays/${essayId}/revisions`)
      return data
    } catch (error: any) {
      console.error('Ошибка получения истории проверок:', error)
      throw error
    }
  },
  
  // Преподаватель проверяет эссе
  reviewEssay: async (
    essayId: number,
    reviewData: {
      point_teacher: number
      feedback_text: string
      status_revision?: string
    }
  ): Promise<Revision> => {
    const useMock = localStorage.getItem('api_mode') === 'mock' ||
                    import.meta.env.VITE_USE_MOCK_API === 'true'
    
    if (useMock) {
      console.log('👨‍🏫 Используем имитатор для проверки преподавателем')
      
      // Имитация сохранения проверки
      return {
        id_revision: Math.floor(Math.random() * 1000) + 2000,
        id_essay: essayId,
        point_teacher: reviewData.point_teacher,
        feedback_text: reviewData.feedback_text,
        revision_date: new Date().toISOString(),
        status_revision: reviewData.status_revision || 'checked_by_teacher',
        created_at: new Date().toISOString()
      }
    }
    
    try {
      const { data } = await api.post<Revision>(`/essays/${essayId}/review`, reviewData)
      return data
    } catch (error: any) {
      console.error('Ошибка проверки эссе:', error)
      throw error
    }
  },
  
  // Статистика системы
  getSystemStats: async (): Promise<SystemStats> => {
    const useMock = localStorage.getItem('api_mode') === 'mock' ||
                    import.meta.env.VITE_USE_MOCK_API === 'true'
    
    if (useMock) {
      console.log('📊 Используем имитатор для статистики')
      return MockAnalysisService.getSystemStats()
    }
    
    try {
      const { data } = await api.get<SystemStats>('/analysis/stats/system')
      console.log('📥 Получена статистика системы:', data)
      return data
    } catch (error: any) {
      console.error('Ошибка получения статистики, используем имитатор:', error)
      return MockAnalysisService.getSystemStats()
    }
  },
  
  // Статистика пользователя
  getUserStats: async (userId: number): Promise<any> => {
    const useMock = localStorage.getItem('api_mode') === 'mock' ||
                    import.meta.env.VITE_USE_MOCK_API === 'true'
    
    if (useMock) {
      console.log('👤 Используем имитатор для статистики пользователя')
      return {
        user_id: userId,
        total_essays: Math.floor(Math.random() * 20) + 5,
        avg_score: Math.floor(Math.random() * 30) + 70,
        essays_by_status: {
          pending: Math.floor(Math.random() * 5),
          checked_by_ai: Math.floor(Math.random() * 10),
          checked_by_teacher: Math.floor(Math.random() * 8),
          completed: Math.floor(Math.random() * 7)
        },
        recent_essays: [
          { id_essay: 1, title_essay: 'Эссе по программированию', point_ai: 85, dispatch_date: '2024-01-15' },
          { id_essay: 2, title_essay: 'Анализ текста', point_ai: 78, dispatch_date: '2024-01-10' },
          { id_essay: 3, title_essay: 'Историческое исследование', point_teacher: 92, dispatch_date: '2024-01-05' }
        ]
      }
    }
    
    try {
      const { data } = await api.get(`/analysis/stats/user/${userId}`)
      return data
    } catch (error: any) {
      console.error('Ошибка получения статистики пользователя:', error)
      throw error
    }
  },
  
  // Информация о дереве решений
  getDecisionTreeInfo: async (): Promise<any> => {
    const useMock = localStorage.getItem('api_mode') === 'mock' ||
                    import.meta.env.VITE_USE_MOCK_API === 'true'
    
    if (useMock) {
      console.log('🌲 Используем имитатор для информации о дереве решений')
      return {
        is_trained: true,
        model_type: 'DecisionTreeClassifier',
        n_features: 15,
        n_classes: 18,
        max_depth: 8,
        training_date: new Date().toISOString(),
        accuracy: 0.87,
        feature_names: [
          'spelling_errors',
          'word_count',
          'avg_sentence_length',
          'punctuation_errors',
          'lexical_diversity',
          'paragraph_count',
          'capitalization_errors',
          'bureaucratic_words_count',
          'formal_tone_score',
          'repetition_count',
          'transition_words',
          'conclusion_present',
          'introduction_present',
          'topic_relevance',
          'keyword_coverage'
        ],
        class_names: [
          'орфография_высокая',
          'орфография_средняя',
          'орфография_низкая',
          'пунктуация_высокая',
          'пунктуация_средняя',
          'пунктуация_низкая',
          'структура_высокая',
          'структура_средняя',
          'структура_низкая',
          'стиль_высокая',
          'стиль_средняя',
          'стиль_низкая',
          'лексика_высокая',
          'лексика_средняя',
          'лексика_низкая',
          'связность_высокая',
          'связность_средняя',
          'нет_проблем'
        ]
      }
    }
    
    try {
      const { data } = await api.get('/classification/decision-tree/info')
      return data
    } catch (error: any) {
      console.error('Ошибка получения информации о дереве решений:', error)
      throw error
    }
  },
  
  // Переобучение модели
  retrainDecisionTree: async (): Promise<RetrainResponse> => {
    const useMock = localStorage.getItem('api_mode') === 'mock' ||
                    import.meta.env.VITE_USE_MOCK_API === 'true'
    
    if (useMock) {
      console.log('🔄 Используем имитатор для переобучения модели')
      
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      return {
        success: true,
        message: 'Модель успешно переобучена на демонстрационных данных',
        accuracy: 0.89,
        training_time: 2.1
      }
    }
    
    try {
      const { data } = await api.post<RetrainResponse>('/classification/decision-tree/retrain')
      return data
    } catch (error: any) {
      console.error('Ошибка переобучения модели:', error)
      throw error
    }
  },
  
  // Быстрый анализ (упрощенный вариант)
  quickAnalyze: async (text: string): Promise<QuickAnalyzeResponse> => {
    const useMock = localStorage.getItem('api_mode') === 'mock' ||
                    import.meta.env.VITE_USE_MOCK_API === 'true'
    
    if (useMock) {
      console.log('⚡ Используем имитатор для быстрого анализа')
      
      await new Promise(resolve => setTimeout(resolve, 300))
      
      const wordCount = text.split(/\s+/).length
      const sentenceCount = (text.match(/[.!?]+/g) || []).length
      
      let score = 80
      
      if (wordCount < 50) score -= 15
      if (sentenceCount < 3) score -= 10
      if (text.includes('прпеодаватель') || text.includes('здеся')) score -= 5
      if (text.includes(',а') || text.includes(' .')) score -= 3
      
      // Ограничиваем диапазон
      score = Math.max(30, Math.min(95, score))
      
      const issues: string[] = []
      if (wordCount < 100) issues.push('Короткий текст')
      if ((text.match(/\n\n/g) || []).length === 0) issues.push('Нет разделения на абзацы')
      if (text.includes('прпеодаватель')) issues.push('Орфографические ошибки')
      
      const recommendations: string[] = []
      if (wordCount < 150) recommendations.push('Увеличьте объем текста')
      if (issues.includes('Нет разделения на абзацы')) recommendations.push('Разделите текст на логические абзацы')
      if (issues.includes('Орфографические ошибки')) recommendations.push('Проверьте орфографию')
      
      return {
        overall_score: score,
        main_issues: issues,
        recommendations: recommendations
      }
    }
    
    try {
      const { data } = await api.post<QuickAnalyzeResponse>('/analysis/quick-analyze', { text })
      return data
    } catch (error: any) {
      console.error('Ошибка быстрого анализа:', error)
      throw error
    }
  },
  
  // Сравнение двух текстов
  compareTexts: async (text1: string, text2: string): Promise<{
    text1_score: number;
    text2_score: number;
    improvement: number;
    differences: Array<{
      aspect: string;
      text1_value: number;
      text2_value: number;
      improvement: number;
    }>
  }> => {
    const useMock = localStorage.getItem('api_mode') === 'mock' ||
                    import.meta.env.VITE_USE_MOCK_API === 'true'
    
    if (useMock) {
      console.log('📊 Используем имитатор для сравнения текстов')
      
      const [analysis1, analysis2] = await Promise.all([
        MockAnalysisService.analyzeText(text1),
        MockAnalysisService.analyzeText(text2)
      ])
      
      const differences = []
      for (const [module, data1] of Object.entries(analysis1.modules)) {
        const data2 = analysis2.modules[module as keyof typeof analysis2.modules]
        differences.push({
          aspect: module === 'grammar' ? 'Грамматика' :
            module === 'structure' ? 'Структура' :
            module === 'style' ? 'Стиль' : 'Релевантность',
          text1_value: data1.score,
          text2_value: data2.score,
          improvement: data2.score - data1.score
        })
      }
      
      return {
        text1_score: analysis1.overall_score,
        text2_score: analysis2.overall_score,
        improvement: analysis2.overall_score - analysis1.overall_score,
        differences
      }
    }
    
    try {
      const { data } = await api.post('/analysis/compare-texts', { text1, text2 })
      return data
    } catch (error: any) {
      console.error('Ошибка сравнения текстов:', error)
      throw error
    }
  },
  
  // Проверка конкретных аспектов текста
  checkSpecificAspects: async (text: string, aspects: string[]): Promise<{
    [aspect: string]: {
      score: number
      issues: string[]
      passed: boolean
    }
  }> => {
    const useMock = localStorage.getItem('api_mode') === 'mock' ||
                    import.meta.env.VITE_USE_MOCK_API === 'true'
    
    if (useMock) {
      console.log('🔍 Используем имитатор для проверки конкретных аспектов:', aspects)
      
      const result: any = {}
      
      for (const aspect of aspects) {
        let score = Math.floor(Math.random() * 30) + 70
        const issues: string[] = []
        
        switch (aspect) {
          case 'spelling':
            if (text.includes('прпеодаватель') || text.includes('здеся')) {
              score -= 15
              issues.push('Обнаружены орфографические ошибки')
            }
            result[aspect] = {
              score,
              issues,
              passed: score >= 70
            }
            break
            
          case 'punctuation':
            if (text.includes(',а') || text.includes(' .')) {
              score -= 10
              issues.push('Проблемы с пунктуацией')
            }
            result[aspect] = {
              score,
              issues,
              passed: score >= 70
            }
            break
            
          case 'structure':
            const paragraphs = (text.match(/\n\n/g) || []).length
            if (paragraphs < 2 && text.length > 200) {
              score -= 20
              issues.push('Недостаточно абзацев для объема текста')
            }
            result[aspect] = {
              score,
              issues,
              passed: score >= 60
            }
            break
            
          case 'formality':
            const informalWords = ['круто', 'классно', 'норм', 'привет']
            let informalCount = 0
            informalWords.forEach(word => {
              if (text.toLowerCase().includes(word)) informalCount++
            })
            
            if (informalCount > 1) {
              score -= 15
              issues.push('Обнаружены неформальные выражения')
            }
            result[aspect] = {
              score,
              issues,
              passed: score >= 65
            }
            break
            
          default:
            result[aspect] = {
              score: 80,
              issues: ['Аспект не проверяется'],
              passed: true
            }
        }
      }
      
      return result
    }
    
    try {
      const { data } = await api.post('/analysis/check-aspects', { text, aspects })
      return data
    } catch (error: any) {
      console.error('Ошибка проверки аспектов:', error)
      throw error
    }
  }
}
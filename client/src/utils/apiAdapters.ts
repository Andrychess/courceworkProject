// src/utils/apiAdapters.ts
import type { AnalysisResult, ClassificationResult } from '../types'

/**
 * Универсальный адаптер для ответов API анализа текста
 */
export function adaptAnalysisResponse(responseData: any): AnalysisResult {
  console.log('🔄 Адаптация анализа:', responseData)

  // ВАРИАНТ 1: Структура FastAPI: { "analysis": {...}, "requested_by": ... }
  if (responseData && typeof responseData === 'object' && 'analysis' in responseData) {
    console.log('✅ Формат 1: данные в поле "analysis"')
    const analysis = responseData.analysis
    
    return {
      overall_score: analysis.overall_score || analysis.score || 0,
      modules: normalizeModules(analysis.modules || {}),
      issues_count: analysis.issues_count || 0,
      detailed_issues: analysis.detailed_issues || analysis.issues || [],
      recommendations: analysis.recommendations || [],
      _raw: responseData,
      _meta: {
        has_decision_tree: !!analysis.decision_tree_analysis,
        requested_by: responseData.requested_by,
        timestamp: new Date().toISOString()
      }
    }
  }

  // ВАРИАНТ 2: Уже правильная структура
  if (responseData && typeof responseData === 'object' && 
      (responseData.overall_score !== undefined || responseData.score !== undefined)) {
    console.log('✅ Формат 2: данные уже в правильном формате')
    return {
      overall_score: responseData.overall_score || responseData.score || 0,
      modules: normalizeModules(responseData.modules || {}),
      issues_count: responseData.issues_count || 0,
      detailed_issues: responseData.detailed_issues || responseData.issues || [],
      recommendations: responseData.recommendations || [],
      _raw: responseData
    }
  }

  // ВАРИАНТ 3: Пустой результат
  console.warn('⚠️ Неизвестная структура анализа')
  return createEmptyAnalysisResult()
}

/**
 * Адаптер для ответов API классификации
 */
export function adaptClassificationResponse(responseData: any): ClassificationResult {
  console.log('🔄 Адаптация классификации:', responseData)

  // ВАРИАНТ 1: Отдельный endpoint классификации
  if (responseData && responseData.classification) {
    console.log('✅ Формат 1: данные в поле "classification"')
    return normalizeClassification(responseData.classification)
  }

  // ВАРИАНТ 2: Данные из анализатора
  if (responseData && responseData.decision_tree_analysis) {
    console.log('✅ Формат 2: decision_tree_analysis из orchestrator')
    return transformDecisionTreeAnalysis(responseData.decision_tree_analysis)
  }

  // ВАРИАНТ 3: Уже правильный формат
  if (responseData && responseData.predicted_problem !== undefined) {
    console.log('✅ Формат 3: уже ClassificationResult')
    return normalizeClassification(responseData)
  }

  // ВАРИАНТ 4: Mock/fallback
  console.warn('⚠️ Неизвестная структура классификации')
  return createEmptyClassificationResult()
}

// ============= ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ =============

/**
 * Нормализация модулей анализа
 */
function normalizeModules(modules: any): Record<string, any> {
  if (!modules || typeof modules !== 'object') return {}
  
  const normalized: Record<string, any> = {}
  
  Object.entries(modules).forEach(([key, moduleData]: [string, any]) => {
    normalized[key] = {
      score: moduleData.score || moduleData.module_score || 0,
      issues_count: moduleData.issues_count || 0,
      issues: Array.isArray(moduleData.issues) ? moduleData.issues : [],
      details: moduleData.details || moduleData.analysis_details || {}
    }
  })
  
  return normalized
}

/**
 * Нормализация классификации
 */
function normalizeClassification(data: any): ClassificationResult {
  return {
    predicted_problem: data.predicted_problem || data.main_problem || 'нет_проблем',
    problem_type: data.problem_type || data.main_problem || 'unknown',
    severity: data.severity || 'low',
    confidence: data.confidence || 0,
    probabilities: data.probabilities || {},
    feature_importance: data.feature_importance || data.feature_analysis?.feature_importance || {},
    top_features: data.top_features || data.feature_analysis?.top_features || []
  }
}

/**
 * Преобразование данных decision_tree_analysis
 */
function transformDecisionTreeAnalysis(treeData: any): ClassificationResult {
  return {
    predicted_problem: treeData.main_problem || treeData.predicted_class || 'нет_проблем',
    problem_type: treeData.main_problem || 'unknown',
    severity: treeData.severity || 'low',
    confidence: treeData.confidence || 0,
    probabilities: treeData.probabilities || {},
    feature_importance: treeData.feature_analysis?.feature_importance || {},
    top_features: treeData.feature_analysis?.top_features || []
  }
}

/**
 * Создание пустого результата анализа
 */
function createEmptyAnalysisResult(): AnalysisResult {
  return {
    overall_score: 0,
    modules: {},
    issues_count: 0,
    detailed_issues: [],
    recommendations: ['Анализ не выполнен. Проверьте подключение к серверу.']
  }
}

/**
 * Создание пустого результата классификации
 */
function createEmptyClassificationResult(): ClassificationResult {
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

/**
 * Функция для тестирования структуры ответа
 */
export function debugApiResponse(responseData: any, endpoint: string) {
  console.group(`🔍 Отладка ответа от ${endpoint}`)
  console.log('Полные данные:', responseData)
  
  if (typeof responseData === 'object') {
    console.log('Ключи:', Object.keys(responseData))
    
    // Поиск score
    function findScores(obj: any, path = ''): Array<{path: string, value: any}> {
      const scores: Array<{path: string, value: any}> = []
      
      for (const key in obj) {
        const newPath = path ? `${path}.${key}` : key
        const value = obj[key]
        
        if (key.toLowerCase().includes('score') && typeof value === 'number') {
          scores.push({ path: newPath, value })
        }
        
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          scores.push(...findScores(value, newPath))
        }
      }
      
      return scores
    }
    
    const scores = findScores(responseData)
    if (scores.length > 0) {
      console.log('Найденные оценки:', scores)
    } else {
      console.log('❌ Оценки не найдены')
    }
  }
  
  console.groupEnd()
}
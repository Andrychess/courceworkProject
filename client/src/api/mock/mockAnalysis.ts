// src/api/mock/mockAnalysis.ts
import type { AnalysisResult, ClassificationResult, SystemStats } from '../../types'

// Имитация анализа текста
export class MockAnalysisService {
  // Анализ произвольного текста
  static async analyzeText(text: string, topic?: string): Promise<AnalysisResult> {
    console.log('🔍 Имитация анализа текста:', { 
      text: text.substring(0, 50) + (text.length > 50 ? '...' : ''), 
      topic 
    })
    
    await this.delay(800) // Имитация задержки
    
    // Генерация случайных, но реалистичных результатов
    const wordCount = text.split(/\s+/).length
    const sentenceCount = (text.match(/[.!?]+/g) || []).length
    const paragraphCount = (text.match(/\n\n|\r\n\r\n/g) || []).length + 1
    
    // Используем конкретные значения для severity вместо string
    const grammarIssues = this.generateGrammarIssues(text)
    const structureIssues = this.generateStructureIssues(text)
    const styleIssues = this.generateStyleIssues(text)
    const relevanceIssues = this.generateRelevanceIssues(text, topic)
    
    return {
      overall_score: this.randomScore(60, 95),
      modules: {
        grammar: {
          score: this.randomScore(70, 100),
          issues_count: grammarIssues.length,
          issues: grammarIssues,
          details: {
            word_count: wordCount,
            sentence_count: sentenceCount,
            avg_sentence_length: wordCount / Math.max(sentenceCount, 1),
            spelling_errors: this.randomInt(0, 3),
            grammar_errors: this.randomInt(0, 2),
          }
        },
        structure: {
          score: this.randomScore(60, 90),
          issues_count: structureIssues.length,
          issues: structureIssues,
          details: {
            paragraph_count: paragraphCount,
            has_introduction: text.length > 100,
            has_conclusion: text.length > 150,
            logical_flow: this.randomScore(60, 90),
          }
        },
        style: {
          score: this.randomScore(65, 85),
          issues_count: styleIssues.length,
          issues: styleIssues,
          details: {
            lexical_diversity: this.randomScore(60, 85),
            formal_tone: this.randomScore(70, 95),
            repetition_count: this.randomInt(0, 2),
          }
        },
        relevance: {
          score: topic ? this.randomScore(75, 95) : this.randomScore(60, 85),
          issues_count: relevanceIssues.length,
          issues: relevanceIssues,
          details: {
            topic_keywords: this.extractKeywords(text),
            relevance_score: topic ? this.randomScore(70, 95) : 0,
          }
        }
      },
      issues_count: this.randomInt(2, 8),
      detailed_issues: this.generateDetailedIssues(text),
      recommendations: this.generateRecommendations()
    }
  }
  
  // Классификация с деревом решений
  static async classifyText(text: string, topic?: string): Promise<ClassificationResult> {
    console.log('🌳 Имитация классификации дерева решений')
    
    await this.delay(600)
    
    // Определяем основные проблемы в тексте
    const problems = this.detectProblems(text)
    const mainProblem = problems.length > 0 ? problems[0] : 'нет_проблем'
    
    return {
      predicted_problem: mainProblem,
      problem_type: this.getProblemType(mainProblem),
      severity: this.getSeverity(mainProblem),
      confidence: this.randomScore(70, 95) / 100,
      probabilities: this.generateProbabilities(problems),
      feature_importance: this.generateFeatureImportance(),
      top_features: this.getTopFeatures(text)
    }
  }
  
  // Статистика системы
  static async getSystemStats(): Promise<SystemStats> {
    await this.delay(300)
    
    return {
      total_users: 156,
      total_courses: 24,
      total_essays: 342,
      active_courses: 18,
      essays_by_status: {
        pending: 45,
        checked_by_ai: 123,
        checked_by_teacher: 89,
        completed: 85,
      },
      avg_ai_score: 82.5,
      avg_teacher_score: 85.2,
      system_load: 'Нормальная',
      recent_activities: [
        { user: 'Иванов И.И.', action: 'Отправил новую работу', time: '10 минут назад' },
        { user: 'Петров П.П.', action: 'Проверил 3 работы', time: '1 час назад' },
        { user: 'Сидоров С.С.', action: 'Создал новый курс', time: '3 часа назад' },
      ]
    }
  }
  
  // Вспомогательные методы
  private static delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
  
  private static randomScore(min: number, max: number): number {
    return Math.round((Math.random() * (max - min) + min) * 10) / 10
  }
  
  private static randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min
  }
  
  private static generateGrammarIssues(text: string) {
    const issues: Array<{type: string, message: string, severity: 'low' | 'medium' | 'high'}> = []
    const commonMistakes = [
      { type: 'Орфография', message: 'Возможная опечатка: "прпеодаватель" → "преподаватель"', severity: 'low' as const },
      { type: 'Пунктуация', message: 'Не хватает запятой перед союзом "а"', severity: 'medium' as const },
      { type: 'Грамматика', message: 'Неверное согласование подлежащего и сказуемого', severity: 'medium' as const },
      { type: 'Орфография', message: 'Слово "здесь" пишется без мягкого знака', severity: 'low' as const },
    ]
    
    const count = this.randomInt(0, 3)
    for (let i = 0; i < count; i++) {
      issues.push(commonMistakes[this.randomInt(0, commonMistakes.length - 1)])
    }
    
    return issues
  }
  
  private static generateStructureIssues(text: string) {
    const issues: Array<{type: string, message: string, severity: 'low' | 'medium' | 'high'}> = []
    const hasParagraphs = (text.match(/\n\n/g) || []).length > 1
    
    if (!hasParagraphs && text.length > 200) {
      issues.push({
        type: 'Структура',
        message: 'Текст состоит из одного абзаца. Рекомендуется разделить на логические части.',
        severity: 'medium'
      })
    }
    
    if (text.length < 100) {
      issues.push({
        type: 'Структура',
        message: 'Текст слишком короткий для полноценного анализа.',
        severity: 'low'
      })
    }
    
    return issues
  }
  
  private static generateStyleIssues(text: string) {
    const issues: Array<{type: string, message: string, severity: 'low' | 'medium' | 'high'}> = []
    const formalWords = ['является', 'осуществляется', 'представляет собой']
    const informalWords = ['круто', 'классно', 'норм']
    
    // Проверяем формальность стиля
    let formalCount = 0
    let informalCount = 0
    
    formalWords.forEach(word => {
      if (text.toLowerCase().includes(word)) formalCount++
    })
    
    informalWords.forEach(word => {
      if (text.toLowerCase().includes(word)) informalCount++
    })
    
    if (informalCount > 2) {
      issues.push({
        type: 'Стиль',
        message: 'Обнаружены неформальные выражения. Для академического текста рекомендуется более формальный стиль.',
        severity: 'medium'
      })
    }
    
    return issues
  }
  
  private static generateRelevanceIssues(text: string, topic?: string) {
    const issues: Array<{type: string, message: string, severity: 'low' | 'medium' | 'high'}> = []
    
    if (topic && !text.toLowerCase().includes(topic.toLowerCase())) {
      issues.push({
        type: 'Релевантность',
        message: `Текст может быть не полностью релевантен теме "${topic}"`,
        severity: 'low'
      })
    }
    
    return issues
  }
  
  private static generateDetailedIssues(text: string) {
    return [
      {
        position: this.randomInt(0, text.length),
        issue: 'Орфографическая ошибка',
        suggestion: 'Исправьте написание слова',
        context: text.substring(0, 100) + '...'
      },
      {
        position: this.randomInt(0, text.length),
        issue: 'Пунктуационная ошибка',
        suggestion: 'Добавьте запятую',
        context: text.substring(50, 150) + '...'
      }
    ]
  }
  
  private static generateRecommendations() {
    const recommendations = [
      'Проверьте орфографию и пунктуацию',
      'Разделите текст на логические абзацы',
      'Используйте более формальный стиль изложения',
      'Добавьте примеры для аргументации',
      'Проверьте согласование времен',
      'Убедитесь, что вывод соответствует введению'
    ]
    
    const count = this.randomInt(2, 4)
    const shuffled = [...recommendations].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, count)
  }
  
  private static detectProblems(text: string): string[] {
    const problems: string[] = []
    
    // Простая эвристика для определения проблем
    if (text.length < 100) problems.push('короткий_текст')
    if ((text.match(/[.!?]+/g) || []).length < 2) problems.push('мало_предложений')
    if ((text.match(/\n\n/g) || []).length === 0) problems.push('нет_абзацев')
    
    // Проверка на частые ошибки
    if (text.includes('прпеодаватель') || text.includes('здеся')) problems.push('орфография')
    if (text.includes(',а') || text.includes(' .')) problems.push('пунктуация')
    
    // Если проблем не найдено
    if (problems.length === 0) problems.push('нет_проблем')
    
    return problems
  }
  
  private static getProblemType(problem: string): string {
    const map: Record<string, string> = {
      'орфография': 'орфография',
      'пунктуация': 'пунктуация',
      'короткий_текст': 'структура',
      'мало_предложений': 'структура',
      'нет_абзацев': 'структура',
      'нет_проблем': 'нет_проблем'
    }
    return map[problem] || 'неизвестно'
  }
  
  private static getSeverity(problem: string): 'low' | 'medium' | 'high' {
    const severityMap: Record<string, 'low' | 'medium' | 'high'> = {
      'орфография': 'medium',
      'пунктуация': 'low',
      'короткий_текст': 'medium',
      'мало_предложений': 'low',
      'нет_абзацев': 'medium',
      'нет_проблем': 'low'
    }
    return severityMap[problem] || 'low'
  }
  
  private static generateProbabilities(problems: string[]) {
    const probs: Record<string, number> = {}
    const totalProblems = ['орфография', 'пунктуация', 'структура', 'стиль', 'нет_проблем']
    
    totalProblems.forEach(problem => {
      if (problems.includes(problem)) {
        probs[problem] = this.randomScore(60, 90) / 100
      } else {
        probs[problem] = this.randomScore(5, 30) / 100
      }
    })
    
    // Нормализуем
    const sum = Object.values(probs).reduce((a, b) => a + b, 0)
    Object.keys(probs).forEach(key => {
      probs[key] = Number((probs[key] / sum).toFixed(2))
    })
    
    return probs
  }
  
  private static generateFeatureImportance() {
    return {
      'spelling_errors': 0.45,
      'word_count': 0.15,
      'avg_sentence_length': 0.12,
      'punctuation_errors': 0.10,
      'lexical_diversity': 0.08,
      'paragraph_count': 0.05,
      'capitalization_errors': 0.03,
      'bureaucratic_words_count': 0.02
    }
  }
  
  private static getTopFeatures(text: string): [string, number][] {
    const features = [
      ['spelling_errors', 0.45],
      ['word_count', 0.15],
      ['avg_sentence_length', 0.12],
      ['punctuation_errors', 0.10],
      ['lexical_diversity', 0.08]
    ] as [string, number][]
    
    // Адаптируем под конкретный текст
    if (text.length > 500) {
      features[1][1] = 0.10 // word_count
      features[4][1] = 0.12 // lexical_diversity
    }
    
    return features
  }
  
  private static extractKeywords(text: string): string[] {
    const words = text.toLowerCase().split(/\s+/)
    const stopWords = ['и', 'в', 'на', 'с', 'по', 'для', 'что', 'это', 'как', 'но']
    
    const freq: Record<string, number> = {}
    words.forEach(word => {
      if (word.length > 3 && !stopWords.includes(word)) {
        freq[word] = (freq[word] || 0) + 1
      }
    })
    
    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word]) => word)
  }
}
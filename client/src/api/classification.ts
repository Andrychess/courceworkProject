import { api } from './axios'
import type { ClassificationResult } from '../types'

export const classificationApi = {
  // Классификация текста с использованием дерева решений
  classifyWithDecisionTree: async (text: string, courseTopic?: string): Promise<any> => {
    const { data } = await api.post('/classification/decision-tree/classify', {
      text,
      course_topic: courseTopic,
    })
    return data
  },

  // Получить информацию о дереве решений
  getDecisionTreeInfo: async (): Promise<any> => {
    const { data } = await api.get('/classification/decision-tree/info')
    return data
  },

  // Переобучить дерево решений
  retrainDecisionTree: async (): Promise<any> => {
    const { data } = await api.post('/classification/decision-tree/retrain')
    return data
  },
}
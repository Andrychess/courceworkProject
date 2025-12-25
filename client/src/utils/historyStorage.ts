interface AnalyzedEssay {
  id: string;
  title: string;
  content: string;
  analysis: any;
  classification?: any;
  timestamp: string;
  wordCount: number;
  status: 'analyzed' | 'saved';
  score?: number;
}

const HISTORY_KEY = 'essay_analysis_history';
const MAX_HISTORY_ITEMS = 50;

export const historyStorage = {
  // Сохранить новое проанализированное эссе
  saveEssay: (essay: {
    title: string;
    content: string;
    analysis: any;
    classification?: any;
  }): AnalyzedEssay => {
    const history = historyStorage.getHistory();
    
    const newEssay: AnalyzedEssay = {
      id: `essay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: essay.title || `Анализ от ${new Date().toLocaleString()}`,
      content: essay.content,
      analysis: essay.analysis,
      classification: essay.classification,
      timestamp: new Date().toISOString(),
      wordCount: essay.content.split(/\s+/).length,
      status: 'analyzed',
      score: essay.analysis?.overall_score || 0
    };
    
    // Добавляем в начало списка
    history.unshift(newEssay);
    
    // Ограничиваем количество элементов
    if (history.length > MAX_HISTORY_ITEMS) {
      history.length = MAX_HISTORY_ITEMS;
    }
    
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    console.log('💾 Сохранено в историю:', newEssay.title);
    
    return newEssay;
  },
  
  // Получить всю историю
  getHistory: (): AnalyzedEssay[] => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Ошибка чтения истории:', error);
      return [];
    }
  },
  
  // Получить эссе по ID
  getEssay: (id: string): AnalyzedEssay | null => {
    const history = historyStorage.getHistory();
    return history.find(item => item.id === id) || null;
  },
  
  // Удалить эссе из истории
  deleteEssay: (id: string): void => {
    const history = historyStorage.getHistory();
    const filtered = history.filter(item => item.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
  },
  
  // Очистить всю историю
  clearHistory: (): void => {
    localStorage.removeItem(HISTORY_KEY);
  },
  
  // Получить статистику
  getStats: () => {
    const history = historyStorage.getHistory();
    return {
      total: history.length,
      byDate: history.reduce((acc, essay) => {
        const date = new Date(essay.timestamp).toLocaleDateString();
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      avgScore: history.length > 0 
        ? history.reduce((sum, essay) => sum + (essay.score || 0), 0) / history.length
        : 0
    };
  },
  
  // Экспорт истории
  exportHistory: (): string => {
    return JSON.stringify(historyStorage.getHistory(), null, 2);
  },
  
  // Импорт истории
  importHistory: (data: string): boolean => {
    try {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        localStorage.setItem(HISTORY_KEY, data);
        return true;
      }
    } catch (error) {
      console.error('Ошибка импорта истории:', error);
    }
    return false;
  }
};
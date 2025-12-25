# app/core/imitators/structure_imitation.py
from typing import List, Dict, Any
import re
import random

class StructureAnalysisImitator:
    def __init__(self):
        self.structure_templates = {
            'good': ['введение', 'основная часть', 'заключение'],
            'academic': ['введение', 'постановка задачи', 'методы', 'результаты', 'обсуждение', 'выводы'],
            'creative': ['завязка', 'развитие', 'кульминация', 'развязка']
        }
        
    def analyze(self, text: str) -> Dict[str, Any]:
        """Имитация структурного анализа текста"""
        
        issues = []
        
        # Разделяем на абзацы
        paragraphs = [p for p in text.split('\n') if p.strip()]
        
        # Разделяем на предложения
        sentences = self._split_sentences(text)
        
        # 1. Анализ абзацев
        paragraph_issues = self._analyze_paragraphs(paragraphs)
        issues.extend(paragraph_issues)
        
        # 2. Анализ предложений
        sentence_issues = self._analyze_sentences(sentences)
        issues.extend(sentence_issues)
        
        # 3. Анализ структуры в целом
        structure_issues = self._analyze_overall_structure(text, paragraphs)
        issues.extend(structure_issues)
        
        # 4. Рандомные рекомендации по структуре
        if random.random() > 0.5:
            random_issues = self._generate_random_structure_issues(paragraphs)
            issues.extend(random_issues)
        
        # Подсчёт статистики
        total_words = sum(len(p.split()) for p in paragraphs)
        avg_paragraph_length = total_words / max(1, len(paragraphs))
        avg_sentence_length = sum(len(s.split()) for s in sentences) / max(1, len(sentences))
        
        # Определяем тип структуры
        structure_type = self._determine_structure_type(len(paragraphs), avg_paragraph_length)
        
        # Балл на основе структуры
        base_score = self._calculate_structure_score(paragraphs, sentences, issues)
        
        # Добавляем случайную вариацию
        score = min(100, max(0, base_score + random.uniform(-3, 3)))
        
        return {
            'score': round(score, 1),
            'issues_count': len(issues),
            'issues': issues,
            'details': {
                'paragraphs_count': len(paragraphs),
                'sentences_count': len(sentences),
                'avg_paragraph_length': round(avg_paragraph_length, 1),
                'avg_sentence_length': round(avg_sentence_length, 1),
                'structure_type': structure_type,
                'has_introduction': any(self._looks_like_introduction(p) for p in paragraphs[:2]),
                'has_conclusion': any(self._looks_like_conclusion(p) for p in paragraphs[-2:]),
                'status': 'анализ завершен'
            }
        }
    
    def _split_sentences(self, text: str) -> List[str]:
        """Разделение текста на предложения"""
        # Используем улучшенное разделение
        sentence_endings = r'[.!?]+'
        sentences = re.split(sentence_endings, text)
        return [s.strip() for s in sentences if s.strip()]
    
    def _analyze_paragraphs(self, paragraphs: List[str]) -> List[Dict]:
        """Анализ абзацев"""
        issues = []
        
        if not paragraphs:
            issues.append({
                'type': 'Структура',
                'message': 'Текст не разделён на абзацы',
                'severity': 'high',
                'suggestion': 'Разделите текст на логические абзацы'
            })
            return issues
        
        # Проверка количества абзацев
        if len(paragraphs) == 1:
            issues.append({
                'type': 'Структура',
                'message': 'Текст состоит из одного абзаца',
                'severity': 'medium',
                'suggestion': 'Разделите текст на несколько абзацев по темам'
            })
        
        # Проверка длины абзацев
        paragraph_lengths = [len(p.split()) for p in paragraphs]
        avg_length = sum(paragraph_lengths) / len(paragraphs)
        
        for i, (para, length) in enumerate(zip(paragraphs, paragraph_lengths)):
            # Слишком короткий абзац
            if length < 15 and length > 0:
                if random.random() > 0.4:
                    issues.append({
                        'type': 'Структура',
                        'message': f'Абзац {i+1} слишком короткий ({length} слов)',
                        'severity': 'low',
                        'suggestion': 'Объедините с соседним абзацем или добавьте деталей',
                        'paragraph': i + 1
                    })
            
            # Слишком длинный абзац
            elif length > 250:
                if random.random() > 0.3:
                    issues.append({
                        'type': 'Структура',
                        'message': f'Абзац {i+1} слишком длинный ({length} слов)',
                        'severity': 'medium',
                        'suggestion': 'Разделите на несколько абзацев',
                        'paragraph': i + 1
                    })
            
            # Аномально длинный/короткий относительно среднего
            elif avg_length > 0 and abs(length - avg_length) / avg_length > 0.7:
                if random.random() > 0.6:
                    issues.append({
                        'type': 'Структура',
                        'message': f'Абзац {i+1} сильно отличается по длине от других',
                        'severity': 'low',
                        'paragraph': i + 1
                    })
        
        return issues
    
    def _analyze_sentences(self, sentences: List[str]) -> List[Dict]:
        """Анализ предложений"""
        issues = []
        
        if not sentences:
            return issues
        
        sentence_lengths = [len(s.split()) for s in sentences]
        avg_length = sum(sentence_lengths) / len(sentences)
        
        too_short = 0
        too_long = 0
        complex_sentences = 0
        
        for i, (sent, length) in enumerate(zip(sentences, sentence_lengths)):
            # Слишком короткое предложение
            if length < 3:
                too_short += 1
                if random.random() > 0.7:
                    issues.append({
                        'type': 'Предложение',
                        'message': f'Предложение слишком короткое ({length} слов)',
                        'severity': 'low',
                        'suggestion': 'Объедините с соседним предложением',
                        'position': i + 1
                    })
            
            # Слишком длинное предложение
            elif length > 35:
                too_long += 1
                if random.random() > 0.5:
                    issues.append({
                        'type': 'Предложение',
                        'message': f'Слишком длинное предложение ({length} слов)',
                        'severity': 'medium',
                        'suggestion': 'Разбейте на несколько предложений',
                        'position': i + 1
                    })
            
            # Сложные конструкции
            if ',' in sent and length > 15:
                complex_sentences += 1
                if random.random() > 0.8:
                    issues.append({
                        'type': 'Синтаксис',
                        'message': 'Слишком сложная синтаксическая конструкция',
                        'severity': 'low',
                        'position': i + 1
                    })
        
        # Статистические проблемы
        if too_short > len(sentences) * 0.3:  # Более 30% коротких предложений
            issues.append({
                'type': 'Стиль',
                'message': 'Слишком много коротких предложений, текст выглядит рубленым',
                'severity': 'medium',
                'suggestion': 'Объединяйте короткие предложения в более сложные конструкции'
            })
        
        if too_long > len(sentences) * 0.2:  # Более 20% длинных предложений
            issues.append({
                'type': 'Стиль',
                'message': 'Слишком много длинных сложных предложений',
                'severity': 'medium',
                'suggestion': 'Упрощайте некоторые предложения для лучшей читаемости'
            })
        
        return issues
    
    def _analyze_overall_structure(self, text: str, paragraphs: List[str]) -> List[Dict]:
        """Анализ общей структуры текста"""
        issues = []
        
        # Проверяем наличие введения
        if paragraphs and not self._looks_like_introduction(paragraphs[0]):
            if random.random() > 0.6:
                issues.append({
                    'type': 'Структура',
                    'message': 'В тексте может отсутствовать введение',
                    'severity': 'medium',
                    'suggestion': 'Добавьте вводный абзац, описывающий тему и цели работы'
                })
        
        # Проверяем наличие заключения
        if paragraphs and not self._looks_like_conclusion(paragraphs[-1]):
            if random.random() > 0.6:
                issues.append({
                    'type': 'Структура',
                    'message': 'В тексте может отсутствовать заключение',
                    'severity': 'medium',
                    'suggestion': 'Добавьте заключительный абзац с выводами'
                })
        
        # Проверяем логическую связность
        if len(paragraphs) > 3:
            transitions = self._check_transitions(paragraphs)
            if transitions < 0.3:  # Мало переходов между абзацами
                if random.random() > 0.5:
                    issues.append({
                        'type': 'Связность',
                        'message': 'Слабая связь между абзацами',
                        'severity': 'low',
                        'suggestion': 'Используйте слова-связки между абзацами'
                    })
        
        return issues
    
    def _generate_random_structure_issues(self, paragraphs: List[str]) -> List[Dict]:
        """Генерация случайных структурных рекомендаций"""
        issues = []
        
        structure_tips = [
            {
                'type': 'Структура',
                'message': 'Рассмотрите возможность добавления подзаголовков',
                'severity': 'low',
                'suggestion': 'Подзаголовки улучшают навигацию по тексту'
            },
            {
                'type': 'Структура',
                'message': 'Используйте списки для перечисления',
                'severity': 'low'
            },
            {
                'type': 'Структура',
                'message': 'Баланс между теорией и примерами можно улучшить',
                'severity': 'medium'
            },
        ]
        
        # Добавляем 0-2 случайные рекомендации
        for _ in range(random.randint(0, 2)):
            if random.random() > 0.3:
                issue = random.choice(structure_tips).copy()
                issues.append(issue)
        
        return issues
    
    def _looks_like_introduction(self, paragraph: str) -> bool:
        """Проверяет, похож ли абзац на введение"""
        intro_keywords = ['введение', 'цель', 'задача', 'рассмотрим', 'данная работа',
                         'актуальность', 'в данной', 'в настоящей']
        
        para_lower = paragraph.lower()
        return any(keyword in para_lower for keyword in intro_keywords)
    
    def _looks_like_conclusion(self, paragraph: str) -> bool:
        """Проверяет, похож ли абзац на заключение"""
        conclusion_keywords = ['вывод', 'заключение', 'итог', 'подводя итог',
                              'таким образом', 'следовательно', 'в результате']
        
        para_lower = paragraph.lower()
        return any(keyword in para_lower for keyword in conclusion_keywords)
    
    def _check_transitions(self, paragraphs: List[str]) -> float:
        """Проверяет наличие переходов между абзацами"""
        transition_words = ['также', 'кроме того', 'более того', 'однако',
                           'тем не менее', 'с другой стороны', 'например',
                           'в частности', 'таким образом', 'следовательно']
        
        transitions_found = 0
        for i in range(1, len(paragraphs)):
            first_sentence = paragraphs[i].split('.')[0].lower()
            if any(trans in first_sentence for trans in transition_words):
                transitions_found += 1
        
        return transitions_found / max(1, len(paragraphs) - 1)
    
    def _determine_structure_type(self, num_paragraphs: int, avg_length: float) -> str:
        """Определяет тип структуры"""
        if num_paragraphs >= 5 and avg_length > 80:
            return 'академическая'
        elif num_paragraphs == 3 and avg_length > 50:
            return 'классическая'
        elif num_paragraphs <= 2:
            return 'минималистичная'
        elif avg_length < 30:
            return 'журналистская'
        else:
            return 'стандартная'
    
    def _calculate_structure_score(self, paragraphs: List[str], sentences: List[str], issues: List[Dict]) -> float:
        """Рассчитывает балл за структуру"""
        base_score = 85
        
        # Штрафы
        if len(paragraphs) == 1:
            base_score -= 15
        elif len(paragraphs) < 3:
            base_score -= 5
        
        # Анализ длины предложений
        if sentences:
            avg_sent_len = sum(len(s.split()) for s in sentences) / len(sentences)
            if avg_sent_len > 40:
                base_score -= 10
            elif avg_sent_len < 8:
                base_score -= 5
        
        # Штраф за проблемы
        penalty = min(len(issues) * 2, 30)
        base_score -= penalty
        
        # Бонусы
        if len(paragraphs) >= 5:
            base_score += 5
        
        return max(30, min(100, base_score))
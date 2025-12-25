# app/core/imitators/relevance_imitation.py
from typing import List, Dict, Any, Optional
import re
import random

class RelevanceAnalysisImitator:
    def __init__(self):
        # Темы и их ключевые слова (расширенный набор)
        self.topic_keywords = {
            'nlp': {
                'keywords': ['обработка', 'язык', 'модель', 'обучение', 'текст', 
                           'анализ', 'семантика', 'синтаксис', 'токенизация',
                           'машинное', 'глубокое', 'нейронная', 'BERT', 'GPT',
                           'классификация', 'извлечение', 'информации'],
                'concepts': ['естественный язык', 'обработка текста', 
                           'языковая модель', 'машинное обучение']
            },
            'education': {
                'keywords': ['образование', 'обучение', 'студент', 'преподаватель',
                           'курс', 'лекция', 'семинар', 'экзамен', 'оценка',
                           'учебный', 'программа', 'методика', 'педагогика',
                           'знания', 'навыки', 'компетенции'],
                'concepts': ['учебный процесс', 'образовательная система',
                           'педагогические технологии']
            },
            'database': {
                'keywords': ['база', 'данные', 'запрос', 'таблица', 'SQL',
                           'реляционная', 'нормализация', 'индекс', 'транзакция',
                           'хранилище', 'извлечение', 'управление', 'схема'],
                'concepts': ['система управления базами данных', 'реляционная модель']
            },
            'programming': {
                'keywords': ['программирование', 'код', 'алгоритм', 'функция',
                           'класс', 'объект', 'интерфейс', 'библиотека', 'фреймворк',
                           'синтаксис', 'отладка', 'тестирование', 'разработка'],
                'concepts': ['объектно-ориентированное программирование', 'разработка ПО']
            },
            'ai': {
                'keywords': ['искусственный', 'интеллект', 'машинное', 'обучение',
                           'нейронная', 'сеть', 'алгоритм', 'данные', 'прогноз',
                           'распознавание', 'образ', 'рекомендательная', 'система'],
                'concepts': ['искусственный интеллект', 'машинное обучение']
            }
        }
        
        # Общие академические слова
        self.academic_words = [
            'исследование', 'анализ', 'метод', 'результат', 'вывод',
            'теория', 'практика', 'эксперимент', 'гипотеза', 'методология',
            'обзор', 'литература', 'дискуссия', 'заключение', 'рекомендация'
        ]
        
        # Слова, снижающие релевантность
        self.off_topic_words = [
            'погода', 'спорт', 'кино', 'музыка', 'еда', 'путешествие',
            'мода', 'красота', 'здоровье', 'отношения', 'хобби'
        ]
    
    def analyze(self, text: str, course_topic: Optional[str] = None) -> Dict[str, Any]:
        """Имитация анализа релевантности текста теме"""
        
        issues = []
        text_lower = text.lower()
        
        # 1. Если тема указана, проверяем релевантность теме
        if course_topic:
            topic_relevance_issues = self._check_topic_relevance(text_lower, course_topic)
            issues.extend(topic_relevance_issues)
        else:
            # 2. Если тема не указана, пытаемся определить тему
            detected_topic = self._detect_topic(text_lower)
            if detected_topic:
                issues.append({
                    'type': 'Тема',
                    'message': f'Текст, вероятно, относится к теме: {detected_topic}',
                    'severity': 'info'
                })
        
        # 3. Проверка академичности текста
        academic_issues = self._check_academic_level(text_lower)
        issues.extend(academic_issues)
        
        # 4. Проверка на оффтоп
        offtopic_issues = self._check_offtopic(text_lower)
        issues.extend(offtopic_issues)
        
        # 5. Проверка глубины раскрытия темы
        depth_issues = self._check_topic_depth(text, course_topic)
        issues.extend(depth_issues)
        
        # 6. Рандомные рекомендации по релевантности
        if random.random() > 0.3:
            random_issues = self._generate_random_relevance_issues(text, course_topic)
            issues.extend(random_issues)
        
        # Статистика
        total_words = len(text_lower.split())
        
        # Подсчёт ключевых слов
        keyword_stats = self._calculate_keyword_statistics(text_lower, course_topic)
        
        # Определение уровня релевантности
        relevance_level = self._determine_relevance_level(keyword_stats, issues)
        
        # Балл
        base_score = self._calculate_relevance_score(keyword_stats, issues, course_topic)
        
        # Добавляем случайную вариацию
        score = min(100, max(0, base_score + random.uniform(-5, 5)))
        
        return {
            'score': round(score, 1),
            'issues_count': len(issues),
            'issues': issues,
            'details': {
                'course_topic': course_topic or 'не указана',
                'detected_topic': self._detect_topic(text_lower) or 'не определена',
                'keyword_coverage': keyword_stats.get('coverage_percent', 0),
                'academic_words_count': keyword_stats.get('academic_words', 0),
                'offtopic_words_count': keyword_stats.get('offtopic_words', 0),
                'relevance_level': relevance_level,
                'status': 'анализ завершен'
            }
        }
    
    def _check_topic_relevance(self, text_lower: str, course_topic: str) -> List[Dict]:
        """Проверка релевантности указанной теме"""
        issues = []
        
        # Нормализуем название темы
        topic_key = course_topic.lower().replace(' ', '_')
        
        # Если тема есть в нашем словаре
        if topic_key in self.topic_keywords:
            topic_info = self.topic_keywords[topic_key]
            keywords = topic_info['keywords']
            concepts = topic_info['concepts']
            
            # Ищем ключевые слова
            found_keywords = []
            for keyword in keywords:
                if keyword in text_lower:
                    found_keywords.append(keyword)
            
            # Ищем ключевые концепции
            found_concepts = []
            for concept in concepts:
                if concept in text_lower:
                    found_concepts.append(concept)
            
            # Анализируем покрытие
            keyword_coverage = len(found_keywords) / max(1, len(keywords))
            
            if keyword_coverage < 0.3:
                if random.random() > 0.2:
                    issues.append({
                        'type': 'Релевантность',
                        'message': f'Мало ключевых слов по теме "{course_topic}"',
                        'severity': 'high' if keyword_coverage < 0.1 else 'medium',
                        'suggestion': f'Используйте больше терминов: {", ".join(keywords[:5])}',
                        'coverage': round(keyword_coverage * 100, 1)
                    })
            
            elif keyword_coverage > 0.7:
                if random.random() > 0.7:
                    issues.append({
                        'type': 'Релевантность',
                        'message': 'Хорошее покрытие темы ключевыми терминами',
                        'severity': 'info'
                    })
            
            # Проверяем ключевые концепции
            if not found_concepts and len(text_lower.split()) > 100:
                if random.random() > 0.5:
                    issues.append({
                        'type': 'Глубина',
                        'message': f'Не упоминаются ключевые концепции темы',
                        'severity': 'medium',
                        'suggestion': f'Рассмотрите: {", ".join(concepts)}'
                    })
        
        else:
            # Для неизвестных тем используем общую проверку
            if random.random() > 0.6:
                issues.append({
                    'type': 'Тема',
                    'message': f'Не удалось найти специфичные ключевые слова для темы "{course_topic}"',
                    'severity': 'low'
                })
        
        return issues
    
    def _detect_topic(self, text_lower: str) -> Optional[str]:
        """Автоматическое определение темы текста"""
        topic_scores = {}
        
        for topic_key, topic_info in self.topic_keywords.items():
            score = 0
            keywords = topic_info['keywords']
            concepts = topic_info['concepts']
            
            # Подсчёт ключевых слов
            for keyword in keywords:
                if keyword in text_lower:
                    score += 2
            
            # Подсчёт концепций (весят больше)
            for concept in concepts:
                if concept in text_lower:
                    score += 5
            
            if score > 0:
                topic_scores[topic_key] = score
        
        if topic_scores:
            # Находим тему с максимальным счётом
            best_topic = max(topic_scores.items(), key=lambda x: x[1])
            
            # Возвращаем тему, если счёт достаточно высок
            if best_topic[1] > 3:
                # Преобразуем ключ в читаемое название
                topic_names = {
                    'nlp': 'Обработка естественного языка',
                    'education': 'Образование',
                    'database': 'Базы данных',
                    'programming': 'Программирование',
                    'ai': 'Искусственный интеллект'
                }
                return topic_names.get(best_topic[0], best_topic[0])
        
        return None
    
    def _check_academic_level(self, text_lower: str) -> List[Dict]:
        """Проверка академического уровня текста"""
        issues = []
        
        # Считаем академические слова
        academic_count = 0
        for word in self.academic_words:
            if word in text_lower:
                academic_count += 1
        
        total_words = len(text_lower.split())
        academic_density = academic_count / max(1, total_words) * 1000  # на 1000 слов
        
        if academic_density < 10 and total_words > 150:
            if random.random() > 0.4:
                issues.append({
                    'type': 'Академичность',
                    'message': 'Недостаточно академической лексики',
                    'severity': 'medium',
                    'suggestion': 'Используйте больше научных терминов и формальных конструкций',
                    'density': round(academic_density, 1)
                })
        
        elif academic_density > 30:
            if random.random() > 0.6:
                issues.append({
                    'type': 'Стиль',
                    'message': 'Возможно избыточное использование академической лексики',
                    'severity': 'low',
                    'suggestion': 'Упростите некоторые формулировки для лучшей читаемости'
                })
        
        return issues
    
    def _check_offtopic(self, text_lower: str) -> List[Dict]:
        """Проверка на оффтоп"""
        issues = []
        
        offtopic_words_found = []
        for word in self.off_topic_words:
            if word in text_lower:
                offtopic_words_found.append(word)
        
        if offtopic_words_found:
            if random.random() > 0.5:
                issues.append({
                    'type': 'Релевантность',
                    'message': f'Обнаружены слова, не относящиеся к академической теме: {", ".join(offtopic_words_found[:3])}',
                    'severity': 'low' if len(offtopic_words_found) < 3 else 'medium',
                    'suggestion': 'Уберите или замените неуместные слова'
                })
        
        return issues
    
    def _check_topic_depth(self, text: str, course_topic: Optional[str]) -> List[Dict]:
        """Проверка глубины раскрытия темы"""
        issues = []
        
        # Простые эвристики для определения глубины
        paragraphs = [p for p in text.split('\n') if p.strip()]
        
        if len(paragraphs) < 3:
            if random.random() > 0.3:
                issues.append({
                    'type': 'Глубина',
                    'message': 'Тема раскрыта поверхностно',
                    'severity': 'medium',
                    'suggestion': 'Добавьте больше деталей, примеров и анализа'
                })
        
        # Проверяем наличие вопросов и анализа
        question_words = ['почему', 'как', 'что', 'зачем', 'когда']
        question_count = sum(1 for word in question_words if word in text.lower())
        
        if question_count == 0 and len(text.split()) > 200:
            if random.random() > 0.6:
                issues.append({
                    'type': 'Анализ',
                    'message': 'Не хватает аналитических вопросов',
                    'severity': 'low',
                    'suggestion': 'Задавайте вопросы по теме для более глубокого анализа'
                })
        
        return issues
    
    def _generate_random_relevance_issues(self, text: str, course_topic: Optional[str]) -> List[Dict]:
        """Генерация случайных рекомендаций по релевантности"""
        issues = []
        
        relevance_tips = [
            {
                'type': 'Релевантность',
                'message': 'Добавьте больше конкретных примеров',
                'severity': 'low',
                'suggestion': 'Примеры делают текст более убедительным'
            },
            {
                'type': 'Релевантность',
                'message': 'Свяжите теорию с практическим применением',
                'severity': 'medium'
            },
            {
                'type': 'Структура',
                'message': 'Рассмотрите разные точки зрения на тему',
                'severity': 'low'
            },
            {
                'type': 'Релевантность',
                'message': 'Укажите актуальность темы',
                'severity': 'low'
            },
        ]
        
        # Добавляем 1-2 случайные рекомендации
        for _ in range(random.randint(1, 2)):
            if random.random() > 0.2:
                issue = random.choice(relevance_tips).copy()
                issues.append(issue)
        
        return issues
    
    def _calculate_keyword_statistics(self, text_lower: str, course_topic: Optional[str]) -> Dict:
        """Подсчёт статистики по ключевым словам"""
        stats = {
            'total_words': len(text_lower.split()),
            'academic_words': 0,
            'offtopic_words': 0,
            'topic_keywords': 0,
            'coverage_percent': 0
        }
        
        # Академические слова
        for word in self.academic_words:
            if word in text_lower:
                stats['academic_words'] += 1
        
        # Оффтоп слова
        for word in self.off_topic_words:
            if word in text_lower:
                stats['offtopic_words'] += 1
        
        # Ключевые слова темы
        if course_topic:
            topic_key = course_topic.lower().replace(' ', '_')
            if topic_key in self.topic_keywords:
                keywords = self.topic_keywords[topic_key]['keywords']
                found_keywords = [k for k in keywords if k in text_lower]
                stats['topic_keywords'] = len(found_keywords)
                stats['coverage_percent'] = len(found_keywords) / max(1, len(keywords)) * 100
        
        return stats
    
    def _determine_relevance_level(self, stats: Dict, issues: List[Dict]) -> str:
        """Определить уровень релевантности"""
        coverage = stats.get('coverage_percent', 0)
        offtopic = stats.get('offtopic_words', 0)
        
        if coverage > 60 and offtopic == 0:
            return 'высокая'
        elif coverage > 30 and offtopic <= 1:
            return 'средняя'
        elif coverage > 10:
            return 'низкая'
        else:
            return 'нерелевантно'
    
    def _calculate_relevance_score(self, stats: Dict, issues: List[Dict], course_topic: Optional[str]) -> float:
        """Рассчитать балл релевантности"""
        base_score = 70
        
        if course_topic:
            coverage = stats.get('coverage_percent', 0)
            
            # Бонус за хорошее покрытие темы
            if coverage > 50:
                base_score += 15
            elif coverage > 30:
                base_score += 5
            elif coverage < 10:
                base_score -= 20
            elif coverage < 20:
                base_score -= 10
        
        # Штраф за оффтоп слова
        offtopic_words = stats.get('offtopic_words', 0)
        base_score -= offtopic_words * 5
        
        # Бонус за академические слова
        academic_words = stats.get('academic_words', 0)
        if academic_words > 5:
            base_score += min(academic_words * 2, 15)
        
        # Штраф за проблемы
        penalty = min(len(issues) * 3, 40)
        base_score -= penalty
        
        return max(30, min(100, base_score))
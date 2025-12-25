# app/core/imitators/style_imitation.py
from typing import List, Dict, Any
import re
import random

class StyleAnalysisImitator:
    def __init__(self):
        # Канцеляризмы и бюрократизмы
        self.bureaucratic_words = [
            'является', 'имеет место', 'осуществляется', 'производится',
            'данный', 'вышеуказанный', 'нижеследующий', 'в отношении',
            'присутствует', 'отсутствует', 'характеризуется', 'наблюдается',
            'представляет собой', 'имеет место быть', 'в целях', 'в рамках',
            'на основании', 'в соответствии с', 'в связи с', 'по причине'
        ]
        
        # Слова-паразиты
        self.filler_words = [
            'как бы', 'типа', 'в общем', 'в принципе', 'короче',
            'так сказать', 'например', 'вообще', 'конкретно'
        ]
        
        # Устаревшие слова
        self.archaic_words = [
            'сие', 'оный', 'таковой', 'дабы', 'ибо', 'поелику'
        ]
        
        # Жаргонизмы
        self.slang_words = [
            'круто', 'прикольно', 'классно', 'отстой', 'жесть',
            'фича', 'баг', 'дедлайн', 'апгрейд', 'скилл'
        ]
        
        # Эмоционально окрашенные слова
        self.emotional_words = [
            'ужасно', 'прекрасно', 'великолепно', 'отвратительно',
            'потрясающе', 'кошмарно', 'фантастически'
        ]
        
        # Стилистические рекомендации
        self.style_tips = [
            "Используйте более активные конструкции",
            "Избегайте пассивного залога",
            "Упрощайте сложные предложения",
            "Используйте конкретные примеры",
            "Обращайтесь к читателю напрямую"
        ]
    
    def analyze(self, text: str) -> Dict[str, Any]:
        """Имитация стилистического анализа"""
        
        issues = []
        text_lower = text.lower()
        
        # 1. Поиск канцеляризмов
        bureaucratic_issues = self._find_bureaucratic_words(text, text_lower)
        issues.extend(bureaucratic_issues)
        
        # 2. Поиск слов-паразитов
        filler_issues = self._find_filler_words(text, text_lower)
        issues.extend(filler_issues)
        
        # 3. Поиск жаргонизмов и сленга
        slang_issues = self._find_slang_words(text, text_lower)
        issues.extend(slang_issues)
        
        # 4. Проверка эмоциональности
        emotional_issues = self._check_emotionality(text, text_lower)
        issues.extend(emotional_issues)
        
        # 5. Проверка пассивного залога
        passive_issues = self._find_passive_voice(text)
        issues.extend(passive_issues)
        
        # 6. Проверка устаревших слов
        archaic_issues = self._find_archaic_words(text_lower)
        issues.extend(archaic_issues)
        
        # 7. Рандомные стилистические рекомендации
        if random.random() > 0.4:
            random_issues = self._generate_random_style_issues(text)
            issues.extend(random_issues)
        
        # Статистика
        words = re.findall(r'\b[а-яА-Я]{3,}\b', text)
        unique_words = set(words)
        
        # Лексическое разнообразие
        ttr = len(unique_words) / len(words) if words else 0
        
        # Сложность слов (средняя длина)
        avg_word_length = sum(len(w) for w in words) / max(1, len(words))
        
        # Балл
        base_score = 80
        penalty = min(len(issues) * 2, 40)
        
        # Бонус за лексическое разнообразие
        if ttr > 0.6:
            base_score += 10
        elif ttr < 0.4:
            base_score -= 10
        
        # Штраф за канцеляризмы
        bureaucratic_count = len([i for i in issues if 'канцеляризм' in i.get('type', '')])
        base_score -= bureaucratic_count * 3
        
        score = max(30, min(100, base_score - penalty))
        
        # Добавляем случайную вариацию
        score = score + random.uniform(-4, 4)
        
        return {
            'score': round(score, 1),
            'issues_count': len(issues),
            'issues': issues,
            'details': {
                'unique_words': len(unique_words),
                'total_words': len(words),
                'ttr': round(ttr, 3),
                'avg_word_length': round(avg_word_length, 2),
                'bureaucratic_words_count': bureaucratic_count,
                'filler_words_count': len([i for i in issues if 'паразит' in i.get('type', '')]),
                'slang_words_count': len([i for i in issues if 'жаргонизм' in i.get('type', '')]),
                'style_type': self._determine_style_type(text),
                'status': 'анализ завершен'
            }
        }
    
    def _find_bureaucratic_words(self, text: str, text_lower: str) -> List[Dict]:
        """Поиск канцеляризмов"""
        issues = []
        
        for word in self.bureaucratic_words:
            # Ищем все вхождения
            pattern = r'\b' + re.escape(word) + r'\b'
            matches = list(re.finditer(pattern, text_lower))
            
            if matches:
                # Определяем серьёзность в зависимости от частоты
                frequency = len(matches)
                severity = 'low'
                
                if frequency > 3:
                    severity = 'high'
                elif frequency > 1:
                    severity = 'medium'
                
                # Случайно выбираем, сообщать ли об ошибке
                if random.random() > 0.3 or severity in ['high', 'medium']:
                    # Генерируем альтернативу
                    alternatives = self._get_alternative_for_bureaucratic(word)
                    
                    issues.append({
                        'type': 'Канцеляризм',
                        'message': f'Канцеляризм "{word}" используется {frequency} раз(а)',
                        'suggestion': f'Используйте вместо этого: {", ".join(alternatives[:2])}',
                        'severity': severity,
                        'count': frequency,
                        'positions': [m.start() for m in matches]
                    })
        
        return issues
    
    def _find_filler_words(self, text: str, text_lower: str) -> List[Dict]:
        """Поиск слов-паразитов"""
        issues = []
        
        for word in self.filler_words:
            if word in text_lower:
                # Подсчитываем количество вхождений
                count = text_lower.count(word)
                
                if count > 1 and random.random() > 0.4:
                    issues.append({
                        'type': 'Слово-паразит',
                        'message': f'Слово-паразит "{word}" используется {count} раз(а)',
                        'suggestion': 'Удалите или замените на более содержательные слова',
                        'severity': 'low' if count < 3 else 'medium',
                        'count': count
                    })
        
        return issues
    
    def _find_slang_words(self, text: str, text_lower: str) -> List[Dict]:
        """Поиск жаргонизмов и сленга"""
        issues = []
        
        for word in self.slang_words:
            pattern = r'\b' + re.escape(word) + r'\b'
            if re.search(pattern, text_lower):
                if random.random() > 0.5:
                    formal_alternatives = self._get_formal_alternative(word)
                    
                    issues.append({
                        'type': 'Жаргонизм' if random.random() > 0.5 else 'Сленг',
                        'message': f'Неформальное слово "{word}" в академическом тексте',
                        'suggestion': f'Используйте более формальное: {formal_alternatives}',
                        'severity': 'low',
                        'context': 'академический стиль'
                    })
        
        return issues
    
    def _check_emotionality(self, text: str, text_lower: str) -> List[Dict]:
        """Проверка эмоциональной окраски"""
        issues = []
        
        emotional_count = 0
        for word in self.emotional_words:
            if word in text_lower:
                emotional_count += 1
        
        # Если много эмоциональных слов в академическом тексте
        if emotional_count > 2 and random.random() > 0.6:
            issues.append({
                'type': 'Стиль',
                'message': 'Слишком эмоциональный тон для академического текста',
                'suggestion': 'Используйте более нейтральные формулировки',
                'severity': 'low'
            })
        
        # Если совсем нет эмоциональной окраски
        elif emotional_count == 0 and random.random() > 0.7:
            issues.append({
                'type': 'Стиль',
                'message': 'Текст может быть слишком сухим и безэмоциональным',
                'suggestion': 'Добавьте умеренную эмоциональную окраску для выразительности',
                'severity': 'low'
            })
        
        return issues
    
    def _find_passive_voice(self, text: str) -> List[Dict]:
        """Поиск пассивного залога"""
        issues = []
        
        # Паттерны для пассивного залога в русском
        passive_patterns = [
            r'\b(был|была|было|были)\s+\w+н\w*\b',  # был сделан, была написана
            r'\b\w+ется\b',  # делается, пишется
            r'\b\w+ются\b',   # делаются, пишутся
            r'\bможно\s+\w+\b',  # можно сделать
            r'\bнужно\s+\w+\b',  # нужно написать
            r'\bследует\s+\w+\b',  # следует отметить
        ]
        
        passive_count = 0
        for pattern in passive_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            passive_count += len(matches)
        
        # Если много пассивных конструкций
        if passive_count > 3 and random.random() > 0.5:
            issues.append({
                'type': 'Стиль',
                'message': f'Обнаружено {passive_count} пассивных конструкций',
                'suggestion': 'Используйте активный залог для большей ясности',
                'severity': 'medium' if passive_count > 5 else 'low',
                'count': passive_count
            })
        
        return issues
    
    def _find_archaic_words(self, text_lower: str) -> List[Dict]:
        """Поиск устаревших слов"""
        issues = []
        
        for word in self.archaic_words:
            if word in text_lower:
                if random.random() > 0.7:
                    modern_alternatives = self._get_modern_alternative(word)
                    
                    issues.append({
                        'type': 'Архаизм',
                        'message': f'Устаревшее слово "{word}"',
                        'suggestion': f'Используйте современный вариант: {modern_alternatives}',
                        'severity': 'low'
                    })
        
        return issues
    
    def _generate_random_style_issues(self, text: str) -> List[Dict]:
        """Генерация случайных стилистических рекомендаций"""
        issues = []
        
        style_issues = [
            {
                'type': 'Стиль',
                'message': 'Используйте больше глаголов действия',
                'severity': 'low',
                'suggestion': 'Глаголы действия делают текст динамичнее'
            },
            {
                'type': 'Стиль',
                'message': 'Избегайте тавтологий',
                'severity': 'medium'
            },
            {
                'type': 'Стиль',
                'message': 'Слишком много существительных в родительном падеже',
                'severity': 'low'
            },
            {
                'type': 'Стиль',
                'message': 'Используйте метафоры и сравнения для выразительности',
                'severity': 'low'
            },
        ]
        
        # Добавляем 1-3 случайные рекомендации
        for _ in range(random.randint(1, 3)):
            if random.random() > 0.2:
                issue = random.choice(style_issues).copy()
                issues.append(issue)
        
        return issues
    
    def _get_alternative_for_bureaucratic(self, word: str) -> List[str]:
        """Получить альтернативы для канцеляризмов"""
        alternatives = {
            'является': ['это', 'представляет собой', 'есть'],
            'имеет место': ['происходит', 'случается', 'наблюдается'],
            'осуществляется': ['проводится', 'выполняется', 'реализуется'],
            'производится': ['делается', 'создаётся', 'изготовляется'],
            'данный': ['этот', 'рассматриваемый', 'указанный'],
            'вышеуказанный': ['упомянутый выше', 'ранее указанный'],
            'нижеследующий': ['следующий', 'далее указанный'],
            'в отношении': ['относительно', 'по поводу', 'касательно']
        }
        
        return alternatives.get(word, ['более простые формулировки'])
    
    def _get_formal_alternative(self, slang_word: str) -> str:
        """Получить формальную альтернативу для сленга"""
        alternatives = {
            'круто': ['эффективно', 'интересно', 'полезно'],
            'прикольно': ['занимательно', 'интересно', 'увлекательно'],
            'классно': ['отлично', 'прекрасно', 'замечательно'],
            'отстой': ['неудовлетворительно', 'плохо', 'неэффективно'],
            'жесть': ['сложно', 'трудно', 'проблематично'],
            'фича': ['функция', 'возможность', 'особенность'],
            'баг': ['ошибка', 'дефект', 'проблема'],
            'дедлайн': ['срок сдачи', 'крайний срок', 'дата завершения'],
            'апгрейд': ['обновление', 'улучшение', 'модернизация'],
            'скилл': ['навык', 'умение', 'компетенция']
        }
        
        return random.choice(alternatives.get(slang_word, ['другое слово']))
    
    def _get_modern_alternative(self, archaic_word: str) -> str:
        """Получить современную альтернативу для архаизма"""
        alternatives = {
            'сие': ['это'],
            'оный': ['тот', 'этот'],
            'таковой': ['такой'],
            'дабы': ['чтобы', 'для того чтобы'],
            'ибо': ['потому что', 'так как'],
            'поелику': ['поскольку', 'так как']
        }
        
        return alternatives.get(archaic_word, ['современный аналог'])
    
    def _determine_style_type(self, text: str) -> str:
        """Определить тип стиля текста"""
        features = {
            'bureaucratic': sum(1 for w in self.bureaucratic_words if w in text.lower()),
            'emotional': sum(1 for w in self.emotional_words if w in text.lower()),
            'slang': sum(1 for w in self.slang_words if w in text.lower()),
            'passive': len(re.findall(r'\b(был|была|было|были)\s+\w+н\w*\b', text))
        }
        
        if features['bureaucratic'] > 5:
            return 'бюрократический'
        elif features['emotional'] > 3:
            return 'эмоциональный'
        elif features['slang'] > 2:
            return 'неформальный'
        elif features['passive'] > 4:
            return 'пассивный'
        else:
            return 'нейтральный'
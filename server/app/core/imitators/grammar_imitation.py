# app/core/imitators/grammar_imitation.py
from typing import List, Dict, Any
import re
import random
from enum import Enum

class ErrorType(Enum):
    SPELLING = "spelling"
    PUNCTUATION = "punctuation"
    GRAMMAR = "grammar"
    TYPO = "typo"
    CASE = "case"

class GrammarAnalysisImitator:
    def __init__(self):
        self.russian_words = [
            'программа', 'анализ', 'система', 'разработка', 'обучение',
            'преподаватель', 'студент', 'университет', 'исследование',
            'алгоритм', 'модель', 'данные', 'информация', 'проект'
        ]
        
        # Шаблоны ошибок
        self.common_errors = {
            'программа': ['програма', 'програма', 'прогрма'],
            'анализ': ['анализ', 'анадиз', 'анлиз'],
            'система': ['система', 'сисема', 'систма'],
            'обучение': ['обучение', 'обучени', 'обучнеие'],
            'преподаватель': ['преподаватель', 'прпеодаватель', 'преподователь'],
            'студент': ['студент', 'студентт', 'студиент'],
            'университет': ['университет', 'универститет', 'унивеситет'],
        }
        
        self.grammar_rules = [
            (r'\b(\w+)(тся|ться)\b', self._check_reflexive_verb),
            (r'\b(\w+)(ый|ий|ой|ая|яя|ое|ее|ие|ые)\b', self._check_adjective_agreement),
            (r'\b(\w+)\s+(\w+)\b', self._check_noun_verb_agreement),
        ]
    
    def analyze(self, text: str) -> Dict[str, Any]:
        """Реалистичная имитация грамматического анализа"""
        
        issues = []
        text_lower = text.lower()
        sentences = re.split(r'[.!?]+', text)
        sentences = [s.strip() for s in sentences if s.strip()]
        
        # 1. Проверка орфографии (случайные ошибки)
        spelling_issues = self._detect_spelling_errors(text)
        issues.extend(spelling_issues)
        
        # 2. Проверка пунктуации
        punctuation_issues = self._detect_punctuation_errors(text)
        issues.extend(punctuation_issues)
        
        # 3. Проверка грамматических правил
        grammar_issues = self._detect_grammar_errors(text)
        issues.extend(grammar_issues)
        
        # 4. Проверка регистра
        case_issues = self._detect_case_errors(text)
        issues.extend(case_issues)
        
        # 5. Рандомные дополнительные ошибки (для реалистичности)
        if random.random() > 0.7:  # 30% шанс
            extra_issues = self._generate_random_issues(text)
            issues.extend(extra_issues)
        
        # Подсчёт статистики
        words = text.split()
        unique_words = set(words)
        avg_word_length = sum(len(w) for w in words) / max(1, len(words))
        
        # Балл (чем больше ошибок - тем меньше балл)
        base_score = 100
        penalty = min(len(issues) * 3, 50)  # Максимальный штраф - 50 баллов
        score = max(base_score - penalty, 30)
        
        # Добавляем случайную вариацию (±5 баллов)
        score = min(100, max(0, score + random.uniform(-5, 5)))
        
        return {
            'score': round(score, 1),
            'issues_count': len(issues),
            'issues': issues,
            'details': {
                'words_count': len(words),
                'unique_words': len(unique_words),
                'sentences_count': len(sentences),
                'avg_word_length': round(avg_word_length, 2),
                'spelling_errors': len([i for i in issues if i['type'] == 'Опечатка']),
                'punctuation_errors': len([i for i in issues if i['type'] == 'Пунктуация']),
                'grammar_errors': len([i for i in issues if i['type'] == 'Грамматика']),
                'status': 'анализ завершен'
            }
        }
    
    def _detect_spelling_errors(self, text: str) -> List[Dict]:
        """Обнаружение орфографических ошибок"""
        issues = []
        words = text.split()
        
        for i, word in enumerate(words):
            word_clean = re.sub(r'[^\w]', '', word.lower())
            
            # Проверка по словарю распространённых ошибок
            for correct_word, errors in self.common_errors.items():
                if word_clean in errors:
                    issues.append({
                        'type': 'Опечатка',
                        'message': f'Возможная опечатка: "{word}" → "{correct_word}"',
                        'suggestion': correct_word,
                        'severity': random.choice(['low', 'medium']),
                        'position': i,
                        'example': f'Пример: {correct_word}'
                    })
            
            # Случайная "ошибка" для реалистичности
            if len(word_clean) > 4 and random.random() > 0.95:
                error_types = [
                    ('лишняя буква', f'{word} → {self._add_extra_letter(word)}'),
                    ('пропущена буква', f'{word} → {self._remove_letter(word)}'),
                    ('замена букв', f'{word} → {self._swap_letters(word)}')
                ]
                error_type, correction = random.choice(error_types)
                issues.append({
                    'type': 'Опечатка',
                    'message': f'Возможная {error_type} в слове "{word}"',
                    'suggestion': correction.split('→')[1].strip(),
                    'severity': 'low',
                    'position': i
                })
        
        return issues
    
    def _detect_punctuation_errors(self, text: str) -> List[Dict]:
        """Обнаружение пунктуационных ошибок"""
        issues = []
        
        # Проверка пробелов после знаков препинания
        for i in range(len(text) - 1):
            if text[i] in ',.!?;:' and text[i+1].isalpha() and text[i+1].islower():
                if random.random() > 0.3:  # 70% шанс обнаружить
                    issues.append({
                        'type': 'Пунктуация',
                        'message': f'Отсутствует пробел после знака препинания "{text[i]}"',
                        'suggestion': f'{text[i]} {text[i+1:]}',
                        'severity': 'low',
                        'position': i
                    })
        
        # Проверка заглавных букв в начале предложений
        sentences = re.split(r'[.!?]+', text)
        offset = 0
        for sentence in sentences:
            if sentence and sentence[0].islower():
                if random.random() > 0.4:  # 60% шанс обнаружить
                    issues.append({
                        'type': 'Пунктуация',
                        'message': 'Предложение должно начинаться с заглавной буквы',
                        'suggestion': sentence[0].upper() + sentence[1:],
                        'severity': 'medium',
                        'position': offset
                    })
            offset += len(sentence) + 1
        
        # Проверка на избыточные знаки препинания
        if '!!' in text or '??' in text or '...' in text and not '…' in text:
            issues.append({
                'type': 'Пунктуация',
                'message': 'Избыточное использование знаков препинания',
                'severity': 'low'
            })
        
        return issues
    
    def _detect_grammar_errors(self, text: str) -> List[Dict]:
        """Обнаружение грамматических ошибок"""
        issues = []
        
        # Проверка согласования "-тся/-ться"
        matches = re.finditer(r'\b(\w+)(тся|ться)\b', text)
        for match in matches:
            word = match.group(0)
            root = match.group(1)
            ending = match.group(2)
            
            # Случайное обнаружение "ошибки"
            if random.random() > 0.8:
                suggested_ending = 'ться' if ending == 'тся' else 'тся'
                suggested_word = root + suggested_ending
                
                issues.append({
                    'type': 'Грамматика',
                    'message': f'Возможно неверное написание глагола: "{word}"',
                    'suggestion': suggested_word,
                    'severity': 'medium',
                    'position': match.start(),
                    'rule': 'Правило написания глаголов с -тся/-ться'
                })
        
        # Проверка числительных с существительными
        numeral_patterns = [
            (r'\b(\d+)\s+(человек|студент|преподаватель)\b', self._check_numeral_agreement),
            (r'\b(оба|обе|двое|трое)\s+(\w+)\b', self._check_collective_numeral),
        ]
        
        for pattern, checker in numeral_patterns:
            matches = re.finditer(pattern, text)
            for match in matches:
                if random.random() > 0.7:
                    suggestion = checker(match)
                    if suggestion:
                        issues.append({
                            'type': 'Грамматика',
                            'message': f'Возможно неверное согласование: "{match.group(0)}"',
                            'suggestion': suggestion,
                            'severity': 'medium',
                            'position': match.start()
                        })
        
        return issues
    
    def _detect_case_errors(self, text: str) -> List[Dict]:
        """Обнаружение ошибок в регистре"""
        issues = []
        
        # Проверка заглавных букв в середине предложения
        words = text.split()
        for i, word in enumerate(words):
            if len(word) > 1 and word[0].islower() and any(c.isupper() for c in word[1:]):
                if random.random() > 0.5:
                    issues.append({
                        'type': 'Регистр',
                        'message': f'Нестандартное использование заглавных букв в слове "{word}"',
                        'severity': 'low',
                        'position': i
                    })
        
        # Проверка строчных букв в именах собственных
        proper_nouns = ['россия', 'москва', 'европа', 'интернет', 'windows', 'python']
        for noun in proper_nouns:
            if noun in text.lower() and noun not in text:
                idx = text.lower().find(noun)
                if random.random() > 0.6:
                    issues.append({
                        'type': 'Регистр',
                        'message': f'Имя собственное должно быть с заглавной буквы: "{text[idx:idx+len(noun)]}"',
                        'suggestion': noun.capitalize(),
                        'severity': 'medium',
                        'position': idx
                    })
        
        return issues
    
    def _generate_random_issues(self, text: str) -> List[Dict]:
        """Генерация случайных дополнительных ошибок"""
        issues = []
        
        issue_types = [
            {
                'type': 'Стиль',
                'message': 'Слишком длинное сложное предложение',
                'severity': 'low',
                'suggestion': 'Разбейте на несколько предложений'
            },
            {
                'type': 'Лексика',
                'message': 'Повторение одного и того же слова',
                'severity': 'low'
            },
            {
                'type': 'Орфография',
                'message': 'Возможная ошибка в написании иностранного слова',
                'severity': 'medium'
            },
        ]
        
        # Добавляем 0-2 случайные ошибки
        for _ in range(random.randint(0, 2)):
            issue = random.choice(issue_types).copy()
            issues.append(issue)
        
        return issues
    
    def _check_reflexive_verb(self, match) -> str:
        """Проверка возвратных глаголов"""
        return None  # В этой версии просто заглушка
    
    def _check_adjective_agreement(self, match) -> str:
        """Проверка согласования прилагательных"""
        return None
    
    def _check_noun_verb_agreement(self, match) -> str:
        """Проверка согласования существительного и глагола"""
        return None
    
    def _check_numeral_agreement(self, match) -> str:
        """Проверка согласования числительного"""
        num = match.group(1)
        noun = match.group(2)
        
        last_digit = int(num[-1])
        if last_digit == 1:
            return f"{num} {noun}"
        elif 2 <= last_digit <= 4:
            return f"{num} {noun}а" if not noun.endswith('а') else match.group(0)
        else:
            return f"{num} {noun}ов" if not noun.endswith('ов') else match.group(0)
    
    def _check_collective_numeral(self, match) -> str:
        """Проверка собирательных числительных"""
        return None
    
    def _add_extra_letter(self, word: str) -> str:
        """Добавить лишнюю букву для имитации ошибки"""
        if len(word) > 3:
            pos = random.randint(1, len(word) - 2)
            return word[:pos] + word[pos] + word[pos:]
        return word
    
    def _remove_letter(self, word: str) -> str:
        """Убрать букву для имитации ошибки"""
        if len(word) > 3:
            pos = random.randint(1, len(word) - 2)
            return word[:pos] + word[pos+1:]
        return word
    
    def _swap_letters(self, word: str) -> str:
        """Поменять буквы местами для имитации ошибки"""
        if len(word) > 4:
            pos = random.randint(1, len(word) - 3)
            letters = list(word)
            letters[pos], letters[pos+1] = letters[pos+1], letters[pos]
            return ''.join(letters)
        return word
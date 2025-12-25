# app/core/classifiers/decision_tree_classifier.py

from typing import List, Dict, Any, Optional, Tuple
import numpy as np
from sklearn.tree import DecisionTreeClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.tree import export_text
import json
import logging
logger = logging.getLogger(__name__)


class TextProblemDecisionTree:
    """
    Классификатор проблем текста на основе дерева решений
    """
    
    def __init__(self, max_depth: int = 10, min_samples_split: int = 5):
        """
        Инициализация классификатора
        
        Args:
            max_depth: Максимальная глубина дерева
            min_samples_split: Минимальное количество образцов для разделения узла
        """
        self.classifier = DecisionTreeClassifier(
            max_depth=max_depth,
            min_samples_split=min_samples_split,
            criterion='gini',  # или 'entropy'
            random_state=42
        )
        self.label_encoder = LabelEncoder()
        self.is_trained = False
        self.feature_names = []
        self.class_names = []
        
        # Предопределенные признаки для извлечения
        self.feature_extractors = {
            'word_count': self._extract_word_count,
            'avg_sentence_length': self._extract_avg_sentence_length,
            'paragraph_count': self._extract_paragraph_count,
            'spelling_errors': self._extract_spelling_errors,
            'punctuation_errors': self._extract_punctuation_errors,
            'capitalization_errors': self._extract_capitalization_errors,
            'lexical_diversity': self._extract_lexical_diversity,
            'bureaucratic_words_count': self._extract_bureaucratic_words,
            'repetition_score': self._extract_repetition_score,
            'structure_score': self._extract_structure_score,
        }
        
        # Проблемы для классификации
        self.problem_types = [
            'орфография_high', 'орфография_medium', 'орфография_low',
            'пунктуация_high', 'пунктуация_medium', 'пунктуация_low',
            'структура_high', 'структура_medium', 'структура_low',
            'стиль_high', 'стиль_medium', 'стиль_low',
            'лексика_high', 'лексика_medium', 'лексика_low',
            'связность_high', 'связность_medium', 'связность_low',
            'нет_проблем'
        ]
    
    def _extract_word_count(self, text: str) -> float:
        """Количество слов"""
        words = text.split()
        return len(words)
    
    def _extract_avg_sentence_length(self, text: str) -> float:
        """Средняя длина предложения в словах"""
        sentences = [s.strip() for s in text.split('.!?') if s.strip()]
        if not sentences:
            return 0
        words_per_sentence = [len(s.split()) for s in sentences]
        return np.mean(words_per_sentence)
    
    def _extract_paragraph_count(self, text: str) -> float:
        """Количество абзацев"""
        paragraphs = [p for p in text.split('\n') if p.strip()]
        return len(paragraphs)
    
    def _extract_spelling_errors(self, text: str) -> float:
        """Оценка орфографических ошибок (упрощенная)"""
        common_typos = {
            'прпеодаватель', 'студентт', 'универститет', 'програмирование',
            'анализз', 'интенсивоность', 'эфективный', 'интелигентный'
        }
        words = set(text.lower().split())
        errors = len(common_typos.intersection(words))
        return errors / max(len(words), 1)
    
    def _extract_punctuation_errors(self, text: str) -> float:
        """Оценка пунктуационных ошибок"""
        # Проверка на отсутствие пробелов после знаков препинания
        errors = 0
        for i in range(len(text) - 1):
            if text[i] in ',.!?;:' and text[i+1].isalpha() and text[i+1].islower():
                errors += 1
        return errors / max(len(text.split()), 1)
    
    def _extract_capitalization_errors(self, text: str) -> float:
        """Ошибки в использовании заглавных букв"""
        sentences = [s.strip() for s in text.split('.!?') if s.strip()]
        errors = 0
        for sentence in sentences:
            if sentence and sentence[0].islower():
                errors += 1
        return errors / max(len(sentences), 1)
    
    def _extract_lexical_diversity(self, text: str) -> float:
        """Лексическое разнообразие (TTR)"""
        words = [w.lower() for w in text.split() if w.isalpha()]
        if not words:
            return 0
        unique_words = set(words)
        return len(unique_words) / len(words)
    
    def _extract_bureaucratic_words(self, text: str) -> float:
        """Количество канцеляризмов"""
        bureaucratic_words = {
            'является', 'имеет место', 'осуществляется', 'производится',
            'данный', 'вышеуказанный', 'нижеследующий', 'в отношении'
        }
        words = text.lower().split()
        count = sum(1 for w in words if w in bureaucratic_words)
        return count / max(len(words), 1)
    
    def _extract_repetition_score(self, text: str) -> float:
        """Оценка повторов слов"""
        words = text.lower().split()
        word_counts = {}
        for word in words:
            if word.isalpha():
                word_counts[word] = word_counts.get(word, 0) + 1
        
        # Считаем слова, которые повторяются слишком часто
        if not words:
            return 0
        repeats = sum(1 for count in word_counts.values() if count > 3)
        return repeats / len(set(words))
    
    def _extract_structure_score(self, text: str) -> float:
        """Оценка структуры текста"""
        paragraphs = [p for p in text.split('\n') if p.strip()]
        if len(paragraphs) < 2:
            return 1.0  # Плохая структура
        
        # Проверяем длину абзацев
        paragraph_lengths = [len(p.split()) for p in paragraphs]
        avg_length = np.mean(paragraph_lengths)
        
        # Считаем отклонения от средней длины
        deviations = [abs(l - avg_length) for l in paragraph_lengths]
        score = np.mean(deviations) / avg_length if avg_length > 0 else 1.0
        
        return min(score, 1.0)
    
    def extract_features(self, text: str) -> np.ndarray:
        """
        Извлечение признаков из текста
        """
        features = []
        feature_names = []
        
        for name, extractor in self.feature_extractors.items():
            try:
                value = extractor(text)
                # Преобразуем numpy типы в Python типы
                if hasattr(value, 'item'):  # Если это numpy тип
                    value = value.item()
                features.append(float(value))
                feature_names.append(str(name))
            except Exception as e:
                logger.error(f"Ошибка извлечения признака {name}: {e}")
                features.append(0.0)
                feature_names.append(str(name))
        
        self.feature_names = feature_names
        return np.array(features).reshape(1, -1)
    
    def train(self, X_train: List[str], y_train: List[str]):
        """
        Обучение классификатора на размеченных данных
        
        Args:
            X_train: Список текстов для обучения
            y_train: Список меток проблем
        """
        logger.info(f"Начинаем обучение на {len(X_train)} примерах")
        
        # Извлекаем признаки
        X_features = []
        for text in X_train:
            features = self.extract_features(text)
            X_features.append(features.flatten())
        
        X_array = np.array(X_features)
        
        # Кодируем метки
        y_encoded = self.label_encoder.fit_transform(y_train)
        self.class_names = self.label_encoder.classes_.tolist()
        
        # Обучаем классификатор
        self.classifier.fit(X_array, y_encoded)
        self.is_trained = True
        
        logger.info(f"Обучение завершено. Классы: {self.class_names}")
        logger.info(f"Глубина дерева: {self.classifier.get_depth()}")
        logger.info(f"Количество листьев: {self.classifier.get_n_leaves()}")
    
    def predict(self, text: str) -> Dict[str, Any]:
        """
        Классификация проблем в тексте
        """
        if not self.is_trained:
            raise ValueError("Классификатор не обучен. Сначала вызовите метод train()")
        
        # Извлекаем признаки
        features = self.extract_features(text)
        
        # Предсказываем
        prediction_encoded = self.classifier.predict(features)[0]
        prediction = self.label_encoder.inverse_transform([prediction_encoded])[0]
        
        # Вероятности для каждого класса
        probabilities = self.classifier.predict_proba(features)[0]
        prob_dict = {
            str(cls): float(prob)  # Преобразуем в Python float
            for cls, prob in zip(self.class_names, probabilities)
        }
        
        # Получаем важность признаков
        feature_importance = {
            str(feat): float(imp)  # Преобразуем в Python float
            for feat, imp in zip(self.feature_names, self.classifier.feature_importances_)
        }
        
        # Определяем основную проблему и её серьезность
        problem_type, severity = self._parse_prediction(prediction)
        
        return {
            'predicted_problem': str(prediction),
            'problem_type': str(problem_type),
            'severity': str(severity),
            'probabilities': prob_dict,
            'feature_importance': feature_importance,
            'top_features': [
                [str(feat), float(imp)]  # Преобразуем в Python типы
                for feat, imp in sorted(
                    feature_importance.items(), 
                    key=lambda x: x[1], 
                    reverse=True
                )[:5]
            ],
            'confidence': float(max(probabilities))
        }
    
    def _parse_prediction(self, prediction: str) -> Tuple[str, str]:
        """Парсинг предсказания на тип проблемы и серьезность"""
        if prediction == 'нет_проблем':
            return 'нет_проблем', 'none'
        
        parts = prediction.split('_')
        if len(parts) >= 2:
            problem_type = '_'.join(parts[:-1])
            severity = parts[-1]
            return problem_type, severity
        
        return prediction, 'unknown'
    
    def get_tree_structure(self) -> str:
        """
        Возвращает текстовое представление дерева решений
        
        Returns:
            Строка с описанием дерева
        """
        if not self.is_trained:
            return "Дерево не обучено"
        
        tree_rules = export_text(
            self.classifier,
            feature_names=self.feature_names,
            class_names=self.class_names
        )
        
        return tree_rules
    
    def save_model(self, filepath: str):
        """
        Сохранение модели в файл
        
        Args:
            filepath: Путь к файлу для сохранения
        """
        import joblib
        model_data = {
            'classifier': self.classifier,
            'label_encoder': self.label_encoder,
            'feature_names': self.feature_names,
            'class_names': self.class_names,
            'is_trained': self.is_trained
        }
        joblib.dump(model_data, filepath)
        logger.info(f"Модель сохранена в {filepath}")
    
    def load_model(self, filepath: str):
        """
        Загрузка модели из файла
        
        Args:
            filepath: Путь к файлу с моделью
        """
        import joblib
        model_data = joblib.load(filepath)
        self.classifier = model_data['classifier']
        self.label_encoder = model_data['label_encoder']
        self.feature_names = model_data['feature_names']
        self.class_names = model_data['class_names']
        self.is_trained = model_data['is_trained']
        logger.info(f"Модель загружена из {filepath}")
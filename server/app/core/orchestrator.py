from typing import Dict, List, Any, Optional
import asyncio
import logging
from app.core.classifiers import TextProblemDecisionTree, TrainingDataGenerator
from app.core.imitators import (
    GrammarAnalysisImitator,
    StructureAnalysisImitator,
    StyleAnalysisImitator,
    RelevanceAnalysisImitator
)
from app import schemas

logger = logging.getLogger(__name__)

class AnalysisOrchestrator:
    def __init__(self):
        # Существующие модули
        self.modules = {
            schemas.ModuleType.GRAMMAR: GrammarAnalysisImitator(),
            schemas.ModuleType.STRUCTURE: StructureAnalysisImitator(),
            schemas.ModuleType.STYLE: StyleAnalysisImitator(),
            schemas.ModuleType.RELEVANCE: RelevanceAnalysisImitator(),
        }
        
        # Новый классификатор на основе дерева решений
        self.decision_tree_classifier = TextProblemDecisionTree(max_depth=8)
        
        # Инициализируем с тренировочными данными
        self._initialize_classifier()
        
        # Веса для итоговой оценки
        self.weights = {
            schemas.ModuleType.GRAMMAR: 0.25,
            schemas.ModuleType.STRUCTURE: 0.20,
            schemas.ModuleType.STYLE: 0.25,
            schemas.ModuleType.RELEVANCE: 0.30,
        }
    
    def _initialize_classifier(self):
        """Инициализация классификатора тренировочными данными"""
        try:
            texts, labels = TrainingDataGenerator.generate_synthetic_data(200)
            self.decision_tree_classifier.train(texts, labels)
            logger.info("Дерево решений инициализировано с тренировочными данными")
        except Exception as e:
            logger.error(f"Ошибка инициализации классификатора: {e}")
    
    async def analyze_text(self, text: str, course_topic: Optional[str] = None) -> Dict[str, Any]:
        """Основной метод анализа текста"""
        
        # Запускаем классификацию деревом решений
        tree_result = self._classify_with_decision_tree(text)
        
        # Запускаем анализ по всем модулям (существующая логика)
        results = {
            "modules": {},
            "overall_score": 0,
            "issues_count": 0,
            "detailed_issues": [],
            "recommendations": [],
            "decision_tree_analysis": tree_result  # Добавляем результат классификации
        }
        
        # Асинхронный запуск модулей (существующий код)
        tasks = []
        for module_type, module in self.modules.items():
            if module_type == schemas.ModuleType.RELEVANCE and course_topic:
                task = self._analyze_module(module, text, course_topic)
            else:
                task = self._analyze_module(module, text)
            tasks.append((module_type, task))
        
        for module_type, task in tasks:
            try:
                module_result = await task
                results["modules"][module_type.value] = module_result
                results["issues_count"] += module_result["issues_count"]
                results["detailed_issues"].extend(module_result["issues"])
            except Exception as e:
                logger.error(f"Error in module {module_type}: {e}")
                results["modules"][module_type.value] = {
                    "score": 50.0,
                    "issues_count": 0,
                    "issues": [],
                    "error": str(e)
                }
        
        # Рассчитываем итоговую оценку
        overall_score = 0
        for module_type, module_data in results["modules"].items():
            if "error" not in module_data:
                weight = self.weights.get(schemas.ModuleType(module_type), 0)
                overall_score += module_data["score"] * weight
        
        results["overall_score"] = round(overall_score, 1)
        
        # Генерируем рекомендации с учетом классификации деревом
        results["recommendations"] = self._generate_recommendations(
            results["detailed_issues"],
            tree_result
        )
        
        return results
    
    def _classify_with_decision_tree(self, text: str) -> Dict[str, Any]:
        """
        Классификация текста с помощью дерева решений
        
        Args:
            text: Входной текст
            
        Returns:
            Результаты классификации
        """
        try:
            result = self.decision_tree_classifier.predict(text)
            
            # Форматируем результат для API
            formatted_result = {
                "main_problem": result["problem_type"],
                "severity": result["severity"],
                "confidence": result["confidence"],
                "predicted_class": result["predicted_problem"],
                "feature_analysis": {
                    "top_features": result["top_features"],
                    "feature_importance": result["feature_importance"]
                },
                "probabilities": {
                    problem: prob 
                    for problem, prob in result["probabilities"].items() 
                    if prob > 0.1  # Показываем только значимые вероятности
                }
            }
            
            return formatted_result
            
        except Exception as e:
            logger.error(f"Ошибка классификации деревом решений: {e}")
            return {
                "main_problem": "unknown",
                "severity": "unknown",
                "confidence": 0.0,
                "predicted_class": "classification_error",
                "feature_analysis": {},
                "probabilities": {},
                "error": str(e)
            }
    
    def _generate_recommendations(self, issues: List[Dict], tree_result: Dict) -> List[str]:
        """
        Генерация текстовых рекомендаций с учетом классификации деревом
        
        Args:
            issues: Список проблем из модулей
            tree_result: Результаты классификации деревом
            
        Returns:
            Список рекомендаций
        """
        recommendations = []
        
        # Рекомендации на основе классификации деревом
        problem_type = tree_result.get("main_problem", "")
        severity = tree_result.get("severity", "")
        confidence = tree_result.get("confidence", 0)
        
        if problem_type and problem_type != "нет_проблем" and confidence > 0.7:
            severity_text = {
                "high": "высокой",
                "medium": "средней",
                "low": "низкой"
            }.get(severity, "")
            
            problem_text = {
                "орфография": "орфографические",
                "пунктуация": "пунктуационные",
                "структура": "структурные",
                "стиль": "стилистические",
                "лексика": "лексические",
                "связность": "проблемы связности"
            }.get(problem_type, problem_type)
            
            if severity_text and problem_text:
                recommendations.append(
                    f"🔍 **Классификация деревом решений:** обнаружены "
                    f"{problem_text} ошибки {severity_text} серьёзности "
                    f"(уверенность: {confidence:.0%})"
                )
        
        # Существующая логика генерации рекомендаций
        high_priority = [i for i in issues if i.get("severity") == "high"]
        medium_priority = [i for i in issues if i.get("severity") == "medium"]
        
        if high_priority:
            recommendations.append("**Высокий приоритет:**")
            for issue in high_priority[:3]:
                recommendations.append(f"• {issue.get('message', '')}")
        
        if medium_priority:
            if recommendations:
                recommendations.append("")
            recommendations.append("**Средний приоритет:**")
            for issue in medium_priority[:3]:
                recommendations.append(f"• {issue.get('message', '')}")
        
        # Рекомендации на основе важных признаков
        top_features = tree_result.get("feature_analysis", {}).get("top_features", [])
        if top_features and confidence > 0.6:
            feature_names_ru = {
                "word_count": "количество слов",
                "avg_sentence_length": "средняя длина предложений",
                "spelling_errors": "орфографические ошибки",
                "punctuation_errors": "пунктуационные ошибки",
                "lexical_diversity": "лексическое разнообразие"
            }
            
            top_feature_name = feature_names_ru.get(top_features[0][0], top_features[0][0])
            if top_feature_name:
                recommendations.append("")
                recommendations.append(
                    f"📊 **Основной диагностируемый признак:** {top_feature_name}"
                )
        
        if not recommendations:
            recommendations.append("Работа соответствует базовым требованиям.")
        
        return recommendations

class AnalysisOrchestrator:
    def __init__(self):
        self.modules = {
            schemas.ModuleType.GRAMMAR: GrammarAnalysisImitator(),
            schemas.ModuleType.STRUCTURE: StructureAnalysisImitator(),
            schemas.ModuleType.STYLE: StyleAnalysisImitator(),
            schemas.ModuleType.RELEVANCE: RelevanceAnalysisImitator(),
        }
        
        # Веса для итоговой оценки
        self.weights = {
            schemas.ModuleType.GRAMMAR: 0.25,
            schemas.ModuleType.STRUCTURE: 0.20,
            schemas.ModuleType.STYLE: 0.25,
            schemas.ModuleType.RELEVANCE: 0.30,
        }

        self.decision_tree_classifier = TextProblemDecisionTree(max_depth=8)

        self._initialize_classifier()
    def _initialize_classifier(self):
        """Инициализация классификатора тренировочными данными"""
        try:
            texts, labels = TrainingDataGenerator.generate_synthetic_data(200)
            self.decision_tree_classifier.train(texts, labels)
            logger.info("Дерево решений инициализировано с тренировочными данными")
        except Exception as e:
            logger.error(f"Ошибка инициализации классификатора: {e}")
            
    async def analyze_text(self, text: str, course_topic: Optional[str] = None) -> Dict[str, Any]:
        """Основной метод анализа текста"""
        
        # Запускаем анализ по всем модулям
        results = {
            "modules": {},
            "overall_score": 0,
            "issues_count": 0,
            "detailed_issues": [],
            "recommendations": []
        }
        
        # Асинхронный запуск модулей
        tasks = []
        for module_type, module in self.modules.items():
            if module_type == schemas.ModuleType.RELEVANCE and course_topic:
                task = self._analyze_module(module, text, course_topic)
            else:
                task = self._analyze_module(module, text)
            tasks.append((module_type, task))
        
        # Ждем завершения всех модулей
        for module_type, task in tasks:
            try:
                module_result = await task
                results["modules"][module_type.value] = module_result
                results["issues_count"] += module_result["issues_count"]
                results["detailed_issues"].extend(module_result["issues"])
            except Exception as e:
                logger.error(f"Error in module {module_type}: {e}")
                # В случае ошибки модуля, используем дефолтные значения
                results["modules"][module_type.value] = {
                    "score": 50.0,
                    "issues_count": 0,
                    "issues": [],
                    "error": str(e)
                }
        
        # Рассчитываем итоговую оценку
        overall_score = 0
        for module_type, module_data in results["modules"].items():
            if "error" not in module_data:
                weight = self.weights.get(schemas.ModuleType(module_type), 0)
                overall_score += module_data["score"] * weight
        
        results["overall_score"] = round(overall_score, 1)
        
        # Генерируем рекомендации
        results["recommendations"] = self._generate_recommendations(results["detailed_issues"])
        
        return results
    
    async def _analyze_module(self, module, text: str, course_topic: Optional[str] = None):
        """Запуск анализа в отдельном потоке для асинхронности"""
        loop = asyncio.get_event_loop()
        
        if course_topic and hasattr(module, 'analyze_with_topic'):
            return await loop.run_in_executor(
                None, 
                module.analyze_with_topic, 
                text, 
                course_topic
            )
        else:
            return await loop.run_in_executor(None, module.analyze, text)
    
    def _generate_recommendations(self, issues: List[Dict]) -> List[str]:
        """Генерация текстовых рекомендаций"""
        recommendations = []
        
        # Группируем по важности
        high_priority = [i for i in issues if i.get("severity") == "high"]
        medium_priority = [i for i in issues if i.get("severity") == "medium"]
        
        if high_priority:
            recommendations.append("**Высокий приоритет:**")
            for issue in high_priority[:3]:  # Не более 3
                recommendations.append(f"• {issue.get('message', '')}")
        
        if medium_priority:
            if recommendations:
                recommendations.append("")  # Пустая строка для разделения
            recommendations.append("**Средний приоритет:**")
            for issue in medium_priority[:3]:
                recommendations.append(f"• {issue.get('message', '')}")
        
        if not recommendations:
            recommendations.append("Работа соответствует базовым требованиям. Продолжайте в том же духе!")
        
        return recommendations
    
    def get_module_weights(self) -> Dict[str, float]:
        """Возвращает текущие веса модулей"""
        return {k.value: v for k, v in self.weights.items()}
    
    def update_module_weight(self, module_type: schemas.ModuleType, weight: float):
        """Обновление веса модуля"""
        if 0 <= weight <= 1:
            self.weights[module_type] = weight
            return True
        return False

# Синглтон инстанс оркестратора
orchestrator = AnalysisOrchestrator()
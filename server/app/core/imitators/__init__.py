# app/core/imitators/__init__.py
from .grammar_imitation import GrammarAnalysisImitator
from .structure_imitation import StructureAnalysisImitator
from .style_imitation import StyleAnalysisImitator
from .relevance_imitation import RelevanceAnalysisImitator

__all__ = [
    'GrammarAnalysisImitator',
    'StructureAnalysisImitator',
    'StyleAnalysisImitator',
    'RelevanceAnalysisImitator'
]
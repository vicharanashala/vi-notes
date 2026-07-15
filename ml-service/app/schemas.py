from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Literal


@dataclass(slots=True)
class TimingSummary:
    totalKeystrokes: int
    avgHoldMs: float | None = None
    avgGapMs: float | None = None


@dataclass(slots=True)
class PasteSummary:
    totalEvents: int
    totalChars: int


@dataclass(slots=True)
class PredictRequest:
    sessionId: str | None
    content: str
    wordCount: int
    timingSummary: TimingSummary
    pasteSummary: PasteSummary


@dataclass(slots=True)
class FeatureVector:
    pasteFraction: float
    keystrokesPerChar: float
    timingCoverage: float
    sentenceLenVariance: float
    vocabDiversity: float
    avgGapMs: float | None
    avgHoldMs: float | None
    sentenceCount: int
    charCount: int
    wordCount: int


@dataclass(slots=True)
class PredictResponse:
    service: str
    modelVersion: str
    ready: bool
    label: Literal["High", "Mixed", "Low"]
    authenticityScore: int
    explanation: str
    recommendation: str
    features: FeatureVector
    signals: list[dict[str, Any]]


@dataclass(slots=True)
class TrainingSample:
    sessionId: str | None
    content: str
    wordCount: int
    timingSummary: TimingSummary
    pasteSummary: PasteSummary
    label: Literal["human", "ai"]

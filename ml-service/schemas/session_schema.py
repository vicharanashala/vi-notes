from pydantic import BaseModel, Field
from typing import Optional, List


class KeystrokeEvent(BaseModel):
    key: str
    eventType: str  # 'keydown' | 'keyup'
    timestamp: float  # Unix ms
    dwellTime: Optional[float] = None
    flightTime: Optional[float] = None


class PasteEvent(BaseModel):
    timestamp: float
    charCount: int
    wordCount: int
    position: int


class PauseSegment(BaseModel):
    startTime: float
    duration: float
    positionInDocument: int


class SessionMetadata(BaseModel):
    totalDuration: float = 0
    totalKeystrokes: int = 0
    totalCharacters: int = 0
    totalWords: int = 0
    pasteCount: int = 0
    pastedCharacters: int = 0
    avgTypingSpeed: float = 0
    avgDwellTime: float = 0
    avgFlightTime: float = 0
    backspaceCount: int = 0
    pauseSegments: List[PauseSegment] = []


class AnalyseRequest(BaseModel):
    session_id: str
    content: str
    keystroke_events: List[KeystrokeEvent] = []
    paste_events: List[PasteEvent] = []
    metadata: SessionMetadata = Field(default_factory=SessionMetadata)


class SuspicionFlag(BaseModel):
    type: str
    severity: str  # LOW | MEDIUM | HIGH | CRITICAL
    description: str
    evidence: dict = {}


class AnalysisResult(BaseModel):
    authenticityScore: float  # 0–100 (100 = definitely human)
    confidence: float         # 0–1
    flags: List[SuspicionFlag]
    behavioralScore: float
    textualScore: float
    dnaMatchScore: Optional[float]
    verdict: str              # HUMAN | AI_SUSPECTED | MIXED | INSUFFICIENT_DATA

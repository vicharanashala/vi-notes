export type SessionStatus = 'ACTIVE' | 'COMPLETED' | 'ANALYSED';

export interface KeystrokeEvent {
  key: string;
  eventType: 'keydown' | 'keyup';
  timestamp: number;
  dwellTime?: number;
  flightTime?: number;
}

export interface PasteEvent {
  timestamp: number;
  charCount: number;
  wordCount: number;
  position: number;
}

export interface PauseSegment {
  startTime: number;
  duration: number;
  positionInDocument: number;
}

export interface SessionMetadata {
  totalDuration: number;
  totalKeystrokes: number;
  totalCharacters: number;
  totalWords: number;
  pasteCount: number;
  pastedCharacters: number;
  avgTypingSpeed: number;
  avgDwellTime: number;
  avgFlightTime: number;
  backspaceCount: number;
  pauseSegments: PauseSegment[];
}

export interface SuspicionFlag {
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  evidence: Record<string, unknown>;
}

export interface AnalysisResult {
  authenticityScore: number;
  confidence: number;
  flags: SuspicionFlag[];
  behavioralScore: number;
  textualScore: number;
  dnaMatchScore: number | null;
  verdict: 'HUMAN' | 'AI_SUSPECTED' | 'MIXED' | 'INSUFFICIENT_DATA';
  rawScore?: number;
  flagPenalty?: number;
}

export type SessionStatus = 'ACTIVE' | 'COMPLETED' | 'ANALYSED';

// User type used by AuthContext and throughout the frontend
export interface User {
  id: string;
  email: string;
  displayName: string;
  sessionCount: number;
  createdAt: string;
}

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

export interface Session {
  _id: string;
  userId: string;
  title: string;
  content: string;
  keystrokeEvents: KeystrokeEvent[];
  pasteEvents: PasteEvent[];
  metadata: SessionMetadata;
  analysis: AnalysisResult | null;
  status: SessionStatus;
  startedAt: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

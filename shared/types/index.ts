/**
 * Shared types between Frontend, Backend, and Electron
 */

// User types
export interface User {
  _id: string;
  name: string;
  email: string;
  googleId: string;
  role: 'student' | 'teacher';
  profileImage?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Keystroke tracking
export interface Keystroke {
  key: string;
  downTime: number; // Unix timestamp
  upTime: number;   // Unix timestamp
  delay: number;    // Time to previous keystroke (ms)
}

export interface PasteEvent {
  timestamp: number;
  textLength: number;
  position: number;
}

export interface TextSnapshot {
  timestamp: number;
  content: string;
  wordCount: number;
}

// Session data
export interface SessionData {
  userId: string;
  sessionId: string;
  content: string;
  keystrokes: Keystroke[];
  textSnapshots: TextSnapshot[];
  pasteEvents: PasteEvent[];
  startTime: Date;
  endTime?: Date;
  typingStats?: TypingStats;
  authenticityScore?: number;
  flags?: string[];
}

export interface TypingStats {
  totalKeystrokes: number;
  averageTypingSpeed: number; // WPM
  stdDeviation: number;
  backspaceCount: number;
  deleteCount: number;
  pasteCount: number;
  totalPauseDuration: number; // ms
  averagePauseDuration: number; // ms
  averageKeyInterval: number; // ms
}

// Analysis results
export interface AnalysisResult {
  authenticityScore: number; // 0-100, higher = more human-like
  flags: {
    type: string;
    severity: 'low' | 'medium' | 'high';
    description: string;
  }[];
  summary: string;
  metrics: {
    typingConsistency: number;
    pausePatterns: number;
    editFrequency: number;
    pasteUsage: number;
  };
}

// Report
export interface Report {
  _id: string;
  userId: string;
  sessionId: string;
  sessionData: SessionData;
  analysisResult: AnalysisResult;
  createdAt: Date;
  updatedAt: Date;
}

// API Request/Response types
export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher';
}

export interface AuthResponse {
  success: boolean;
  user: AuthUser;
  token: string;
}

export interface SessionStartRequest {
  userId: string;
  sessionTitle?: string;
}

export interface SessionEndRequest {
  sessionId: string;
  finalContent: string;
}

export interface KeystrokeEvent {
  key: string;
  downTime: number;
  upTime: number;
  delay: number;
}

export interface KeystrokeSubmitRequest {
  sessionId: string;
  keystrokes: KeystrokeEvent[];
  currentContent: string;
  pasteEvent?: {
    textLength: number;
    position: number;
  };
}

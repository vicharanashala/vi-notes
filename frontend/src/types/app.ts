import { SessionData, AnalysisResult, AuthUser } from '../../../shared/types';

/**
 * Frontend-specific types
 */
export interface AppState {
  user: AuthUser | null;
  isLoading: boolean;
  error: string | null;
}

export interface EditorState {
  sessionId: string | null;
  content: string;
  isRecording: boolean;
  wordCount: number;
  characterCount: number;
  typingSpeed: number;
  elapsedTime: number;
}

export interface ReportData {
  sessionId: string;
  analysisResult: AnalysisResult;
  sessionData: SessionData;
}

export interface TypingMetric {
  label: string;
  value: string | number;
  unit?: string;
}

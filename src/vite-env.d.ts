/// <reference types="vite/client" />

type SessionEvent = {
  t: number;
  type: "keydown" | "delete" | "paste" | "composition";
  key?: string;
  length?: number;
};

type AnalysisResponse = {
  authenticityScore: number;
  confidenceBand: string;
  suspiciousPatterns: string[];
  evidence: {
    wordCount: number;
    sentenceCount: number;
    wordsPerMinute: number;
    pauseCount: number;
    correctionCount: number;
    pasteCount: number;
    rhythmVariance: number;
    lexicalDiversity: number;
    sentenceLengthVariance: number;
  };
};

type AuthUser = {
  id: string;
  email: string;
};

type AuthResponse = {
  token: string;
  user: AuthUser;
};

type SavedSession = {
  id: string;
  text: string;
  events: SessionEvent[];
  startedAt: number;
  endedAt: number;
  createdAt: string;
  report: AnalysisResponse;
};

declare global {
  interface Window {
    viNotes: {
      register: (payload: { email: string; password: string }) => Promise<AuthResponse>;
      login: (payload: { email: string; password: string }) => Promise<AuthResponse>;
      getCurrentUser: (token: string) => Promise<{ user: AuthUser }>;
      analyzeSession: (payload: {
        text: string;
        events: SessionEvent[];
        startedAt: number;
        endedAt: number;
      }) => Promise<AnalysisResponse>;
      saveSession: (
        token: string,
        payload: {
          text: string;
          events: SessionEvent[];
          startedAt: number;
          endedAt: number;
        }
      ) => Promise<{ session: SavedSession }>;
      listSessions: (token: string) => Promise<{ sessions: SavedSession[] }>;
    };
  }
}

export {};

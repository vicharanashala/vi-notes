export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
  };
}

export interface KeystrokeSample {
  downTs: number;
  upTs: number;
  holdMs: number;
  interKeyDelayMs: number | null;
}

export interface PasteEventSample {
  timestamp: number;
  length: number;
}

export interface SessionPayload {
  text: string;
  keystrokes: KeystrokeSample[];
  pasteEvents: PasteEventSample[];
}

export interface SessionRecord {
  _id: string;
  text: string;
  pasteEvents: PasteEventSample[];
  summary: {
    avgHoldMs: number;
    avgInterKeyDelayMs: number;
    charsPerMinute: number;
    totalDurationMs: number;
  };
  analysis: {
    score: number;
    classification: "Human" | "Suspicious";
    reasons: string[];
  };
  createdAt: string;
}

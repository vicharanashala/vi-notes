export type WritingEventType =
  | "keydown"
  | "delete"
  | "paste"
  | "cursor-move"
  | "focus"
  | "blur";

export type CharacterClass = "letter" | "digit" | "whitespace" | "punctuation" | "other";

export interface WritingEvent {
  timestamp: number;
  eventType: WritingEventType;
  charClass?: CharacterClass;
  deltaChars?: number;
  cursorPosition?: number;
  pastedChars?: number;
}

export interface SessionCreateRequest {
  userId?: string;
  title?: string;
}

export interface SessionCreateResponse {
  sessionId: string;
  createdAt: string;
}

export interface SessionEventsRequest {
  events: WritingEvent[];
}

export interface SessionFinalizeRequest {
  text: string;
}

export interface AnalysisBreakdown {
  behavioralScore: number;
  textualScore: number;
  crossVerificationScore: number;
}

export interface SuspiciousSegment {
  reason: string;
  excerpt: string;
  confidenceImpact: number;
}

export interface AuthenticityReport {
  id: string;
  sessionId: string;
  createdAt: string;
  confidenceScore: number;
  classification: "likely-human" | "mixed-or-assisted" | "likely-ai-generated";
  indicators: string[];
  suspiciousSegments: SuspiciousSegment[];
  breakdown: AnalysisBreakdown;
}

export type TimingSummary = {
  totalKeystrokes: number;
  avgHoldMs: number | null;
  avgGapMs: number | null;
};

export type PasteSummary = {
  totalEvents: number;
  totalChars: number;
};

export type WritingSessionPayload = {
  title?: string;
  content: string;
  wordCount: number;
  timingSummary: TimingSummary;
  pasteSummary: PasteSummary;
  label?: "human" | "ai" | "unknown";
};

export type WritingSessionSummary = {
  id: string;
  title: string;
  wordCount: number;
  createdAt: string;
  updatedAt: string;
  revisionCount: number;
  label?: "human" | "ai" | "unknown";
};

export type WritingSessionDetail = WritingSessionPayload & {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  revisionCount: number;
  saveHistory: string[];
  label: "human" | "ai" | "unknown";
};

export type SaveStatus = "idle" | "saving" | "saved" | "error";

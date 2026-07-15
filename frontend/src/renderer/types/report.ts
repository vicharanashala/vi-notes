export type SessionReport = {
  analysisVersion: string;
  generatedAt: string;
  sessionId: string;
  authenticity: {
    score: number;
    label: "High" | "Mixed" | "Low";
    explanation: string;
    recommendation: string;
  };
  metrics: {
    pasteFraction: number;
    keystrokesPerChar: number;
    sentenceLenVariance: number;
    vocabDiversity: number;
    timingCoverage: number;
  };
  breakdown: Array<{
    signal: string;
    weight: number;
    score: number;
    note: string;
  }>;
  conclusions: string[];
  confidence: number;
  mlStatus: {
    ready: boolean;
    note: string;
  };
  mlPrediction?: {
    service: string;
    modelVersion: string;
    ready: boolean;
    label: "High" | "Mixed" | "Low";
    authenticityScore: number;
    explanation: string;
    recommendation: string;
    features: {
      pasteFraction: number;
      keystrokesPerChar: number;
      timingCoverage: number;
      sentenceLenVariance: number;
      vocabDiversity: number;
      avgGapMs: number | null;
      avgHoldMs: number | null;
      sentenceCount: number;
      charCount: number;
      wordCount: number;
    };
    signals: Array<{
      signal: string;
      weight: number;
      score: number;
      note: string;
    }>;
  } | null;
};

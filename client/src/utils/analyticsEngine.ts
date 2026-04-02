import type { KeystrokeLog } from "../types";

export interface AuthenticityMetrics {
  score: number;
  vocabularyDiversity: number;
  sentenceLengthVariance: number;
  typingVariance: number;
  deletionsRatio: number;
  pasteCount: number;
  suspiciousPatterns: string[];
}

export function extractTextFromNodes(nodes: any[]): string {
  if (!nodes || nodes.length === 0) return "";
  return nodes
    .filter(n => n.data?.label || n.data?.shape === "text")
    .map(n => n.data?.label || "")
    .join(" ");
}

export function calculateVocabularyDiversity(text: string): number {
  const words = text.toLowerCase().match(/\b\w+\b/g) || [];
  if (words.length === 0) return 0;
  const uniqueWords = new Set(words);
  return uniqueWords.size / words.length;
}

export function calculateSentenceLengthVariance(text: string): number {
  const sentences = text.split(/[.?!]+/).map(s => s.trim()).filter(s => s.length > 0);
  if (sentences.length <= 1) return 0;
  
  const lengths = sentences.map(s => (s.match(/\b\w+\b/g) || []).length);
  const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
  
  const variance = lengths.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / lengths.length;
  return variance; // High variance indicates human, 0 indicates robotic uniformity
}

export function analyzeTypingPatterns(keystrokes: KeystrokeLog[]) {
  if (keystrokes.length < 2) return { typingVariance: 0, deletionsRatio: 0, typingSpeedAvg: 0 };
  
  // Calculate time between consecutive down strokes
  const downStrokes = keystrokes.filter(k => k.type === "down");
  const intervals: number[] = [];
  let deletions = 0;
  
  if (downStrokes.length < 2) return { typingVariance: 0, deletionsRatio: 0, typingSpeedAvg: 0 };

  for (let i = 1; i < downStrokes.length; i++) {
    intervals.push(downStrokes[i].timestamp - downStrokes[i - 1].timestamp);
    if (downStrokes[i].key === "Backspace" || downStrokes[i].key === "Delete") {
      deletions++;
    }
  }

  const meanInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const variance = intervals.reduce((acc, val) => acc + Math.pow(val - meanInterval, 2), 0) / intervals.length;
  const typingSpeedAvg = meanInterval > 0 ? (1000 / meanInterval) : 0; // chars per second roughly

  return {
    typingVariance: variance,
    deletionsRatio: deletions / downStrokes.length,
    typingSpeedAvg
  };
}

export function generateAuthenticityReport(keystrokes: KeystrokeLog[], text: string, pasteCount: number): AuthenticityMetrics {
  const vocabDiv = calculateVocabularyDiversity(text);
  const sentenceVar = calculateSentenceLengthVariance(text);
  const { typingVariance, deletionsRatio } = analyzeTypingPatterns(keystrokes);

  const suspiciousPatterns: string[] = [];
  
  let score = 100;

  // Penalty for pasting
  if (pasteCount > 0) {
    score -= Math.min(pasteCount * 25, 60);
    suspiciousPatterns.push(`Detected ${pasteCount} paste occurrence(s).`);
  }

  // Artificial text often has low sentence length variance
  // If we have some sentences, and variance is extremely low, penalize
  const sentences = text.split(/[.?!]+/).filter(s => s.trim().length > 0);
  if (sentences.length >= 3 && sentenceVar < 2) {
    score -= 15;
    suspiciousPatterns.push("Highly uniform sentence lengths detected.");
  }

  // Evaluate Typing Rhythm
  // Human typing typically has high variance (bursts, pauses)
  // Low variance = bot/macro
  // No keystrokes but high text length = pasting not properly caught, or loaded from somewhere else.
  if (text.length > 50 && keystrokes.length < 10) {
    score -= 80;
    suspiciousPatterns.push("Text volume highly mismatches keystroke count (Ghost Typing).");
  } else if (keystrokes.length > 50) {
    // If typing variance is unnaturally low (< 500 ms^2 variance is very weird for humans)
    if (typingVariance < 500) {
      score -= 20;
      suspiciousPatterns.push("Typing rhythm is unnaturally uniform.");
    }
    
    // Human deletions: typically we expect at least 1-2% deletions
    if (deletionsRatio === 0 && text.length > 200) {
      score -= 10;
      suspiciousPatterns.push("Zero corrections made during a long typing session.");
    }
  }

  // Normalize score
  score = Math.max(0, Math.min(100, Math.round(score)));

  // If there's barely any text, don't judge poorly based on metrics that require large sample size
  if (text.length < 20) {
    score = 100; 
  }

  return {
    score,
    vocabularyDiversity: vocabDiv,
    sentenceLengthVariance: sentenceVar,
    typingVariance,
    deletionsRatio,
    pasteCount,
    suspiciousPatterns
  };
}

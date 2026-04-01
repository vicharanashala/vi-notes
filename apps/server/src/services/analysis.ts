import type { AuthenticityReport, SuspiciousSegment, WritingEvent } from "@vi-notes/shared";

interface Stats {
  mean: number;
  stdDev: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function calculateStats(values: number[]): Stats {
  if (values.length === 0) {
    return { mean: 0, stdDev: 0 };
  }

  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
  return { mean, stdDev: Math.sqrt(variance) };
}

function tokenizeText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function sentenceSplit(text: string): string[] {
  return text
    .split(/[.!?]+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

function getBehavioralScore(events: WritingEvent[], indicators: string[]): number {
  if (events.length < 10) {
    indicators.push("Limited behavior data reduced confidence precision");
    return 45;
  }

  const keyEvents = events.filter((event) => event.eventType === "keydown");
  const deleteEvents = events.filter((event) => event.eventType === "delete");
  const pasteEvents = events.filter((event) => event.eventType === "paste");

  const intervals: number[] = [];
  for (let i = 1; i < keyEvents.length; i += 1) {
    intervals.push(keyEvents[i].timestamp - keyEvents[i - 1].timestamp);
  }

  const { mean: intervalMean, stdDev: intervalStd } = calculateStats(intervals.filter((v) => v > 0 && v < 4000));
  const pauseCount = intervals.filter((interval) => interval > 1200).length;

  const deleteRate = deleteEvents.length / Math.max(keyEvents.length, 1);
  const pasteChars = pasteEvents.reduce((sum, event) => sum + (event.pastedChars || 0), 0);

  let score = 50;
  if (intervalStd >= 80) {
    score += 12;
    indicators.push("Typing speed variance aligns with natural human rhythm");
  } else {
    score -= 10;
    indicators.push("Keystroke timing appears overly uniform");
  }

  if (pauseCount >= Math.max(2, Math.floor(keyEvents.length / 40))) {
    score += 10;
    indicators.push("Pause distribution indicates active drafting and reflection");
  } else {
    score -= 8;
    indicators.push("Low pause diversity may indicate generated or inserted text");
  }

  if (deleteRate >= 0.05 && deleteRate <= 0.35) {
    score += 10;
    indicators.push("Revision frequency is consistent with organic writing");
  } else if (deleteRate < 0.02) {
    score -= 10;
    indicators.push("Near-zero revision behavior is atypical for human drafting");
  }

  if (pasteChars > 0) {
    const pastePenalty = clamp(pasteChars / 30, 2, 16);
    score -= pastePenalty;
    indicators.push(`Detected ${pasteChars} pasted characters in writing session`);
  }

  if (intervalMean < 70 && keyEvents.length > 120) {
    score -= 8;
    indicators.push("Extremely high sustained typing speed detected");
  }

  return clamp(Math.round(score), 0, 100);
}

function getTextualScore(text: string, indicators: string[], suspiciousSegments: SuspiciousSegment[]): number {
  const tokens = tokenizeText(text);
  const sentences = sentenceSplit(text);

  if (tokens.length < 40) {
    indicators.push("Short text sample limits linguistic reliability");
  }

  const uniqueWords = new Set(tokens).size;
  const lexicalDiversity = uniqueWords / Math.max(tokens.length, 1);
  const sentenceLengths = sentences.map((sentence) => tokenizeText(sentence).length).filter((value) => value > 0);
  const { stdDev: sentenceStdDev, mean: sentenceMean } = calculateStats(sentenceLengths);

  let score = 50;
  if (lexicalDiversity >= 0.35 && lexicalDiversity <= 0.8) {
    score += 12;
    indicators.push("Vocabulary diversity is within expected human-authored range");
  } else {
    score -= 10;
    indicators.push("Vocabulary diversity falls outside typical range");
  }

  if (sentenceStdDev >= 4) {
    score += 10;
    indicators.push("Sentence length variation suggests natural style shifts");
  } else {
    score -= 9;
    indicators.push("Sentence structure is unusually uniform");
    const flatSentence = sentences.find((sentence) => tokenizeText(sentence).length >= sentenceMean - 2);
    if (flatSentence) {
      suspiciousSegments.push({
        reason: "Uniform sentence-length pattern",
        excerpt: flatSentence.slice(0, 220),
        confidenceImpact: 8
      });
    }
  }

  if (tokens.length > 300 && lexicalDiversity < 0.2) {
    score -= 12;
    suspiciousSegments.push({
      reason: "Low lexical diversity in long-form text",
      excerpt: text.slice(0, 240),
      confidenceImpact: 12
    });
  }

  return clamp(Math.round(score), 0, 100);
}

function getCrossVerificationScore(
  events: WritingEvent[],
  text: string,
  indicators: string[],
  suspiciousSegments: SuspiciousSegment[]
): number {
  const keyEvents = events.filter((event) => event.eventType === "keydown").length;
  const deleteEvents = events.filter((event) => event.eventType === "delete").length;
  const pasteChars = events.filter((event) => event.eventType === "paste").reduce((sum, event) => sum + (event.pastedChars || 0), 0);
  const characters = text.length;

  let score = 50;
  const keystrokeCoverage = keyEvents / Math.max(characters, 1);

  if (keystrokeCoverage >= 0.55) {
    score += 14;
    indicators.push("Text length is well-supported by incremental keystroke activity");
  } else {
    score -= 15;
    indicators.push("Text volume exceeds observed keystroke activity");
    suspiciousSegments.push({
      reason: "Behavior-content mismatch",
      excerpt: text.slice(0, 240),
      confidenceImpact: 15
    });
  }

  if (deleteEvents / Math.max(keyEvents, 1) < 0.015 && characters > 300) {
    score -= 8;
    indicators.push("Large polished output with minimal revision behavior");
  }

  if (pasteChars > characters * 0.35) {
    score -= 12;
    indicators.push("Significant portion of content appears inserted");
    suspiciousSegments.push({
      reason: "High pasted content ratio",
      excerpt: text.slice(Math.max(0, text.length - 220)),
      confidenceImpact: 12
    });
  }

  return clamp(Math.round(score), 0, 100);
}

function classify(confidenceScore: number): AuthenticityReport["classification"] {
  if (confidenceScore >= 70) {
    return "likely-human";
  }
  if (confidenceScore >= 40) {
    return "mixed-or-assisted";
  }
  return "likely-ai-generated";
}

export function createAuthenticityReport(events: WritingEvent[], text: string): Omit<AuthenticityReport, "id" | "sessionId" | "createdAt"> {
  const indicators: string[] = [];
  const suspiciousSegments: SuspiciousSegment[] = [];

  const behavioralScore = getBehavioralScore(events, indicators);
  const textualScore = getTextualScore(text, indicators, suspiciousSegments);
  const crossVerificationScore = getCrossVerificationScore(events, text, indicators, suspiciousSegments);

  const confidenceScore = Math.round(behavioralScore * 0.4 + textualScore * 0.3 + crossVerificationScore * 0.3);

  return {
    confidenceScore,
    classification: classify(confidenceScore),
    indicators: Array.from(new Set(indicators)).slice(0, 12),
    suspiciousSegments: suspiciousSegments.slice(0, 6),
    breakdown: {
      behavioralScore,
      textualScore,
      crossVerificationScore
    }
  };
}

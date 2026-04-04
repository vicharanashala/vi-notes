import { IKeystrokeSample, IPasteEvent, IAnalysisResult } from "../models/WritingSession";

function average(values: number[]): number {
  if (!values.length) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function standardDeviation(values: number[]): number {
  if (values.length < 2) {
    return 0;
  }

  const mean = average(values);
  const variance = average(values.map((value) => (value - mean) ** 2));
  return Math.sqrt(variance);
}

export function calculateSummary(keystrokes: IKeystrokeSample[], text: string) {
  const holdValues = keystrokes.map((entry) => entry.holdMs).filter((value) => value >= 0);
  const delayValues = keystrokes
    .map((entry) => entry.interKeyDelayMs)
    .filter((value): value is number => value !== null && value >= 0);

  const firstDown = keystrokes.length ? Math.min(...keystrokes.map((entry) => entry.downTs)) : 0;
  const lastUp = keystrokes.length ? Math.max(...keystrokes.map((entry) => entry.upTs)) : 0;
  const totalDurationMs = Math.max(lastUp - firstDown, 0);

  const charsPerMinute = totalDurationMs > 0 ? (text.length / totalDurationMs) * 60000 : 0;

  return {
    avgHoldMs: average(holdValues),
    avgInterKeyDelayMs: average(delayValues),
    charsPerMinute,
    totalDurationMs
  };
}

export function analyzeWriting(
  text: string,
  keystrokes: IKeystrokeSample[],
  pasteEvents: IPasteEvent[]
): IAnalysisResult {
  const reasons: string[] = [];
  let score = 100;

  // Calculate metrics
  const pasteCount = pasteEvents.length;
  const pastedCharsTotal = pasteEvents.reduce((sum, event) => sum + event.length, 0);
  const keystrokeCount = keystrokes.length;

  // Calculate typing speed (chars per minute)
  const firstDown = keystrokes.length ? Math.min(...keystrokes.map((entry) => entry.downTs)) : 0;
  const lastUp = keystrokes.length ? Math.max(...keystrokes.map((entry) => entry.upTs)) : 0;
  const totalDurationMs = Math.max(lastUp - firstDown, 0);
  const typingSpeed = totalDurationMs > 0 ? (text.length / totalDurationMs) * 60000 : 0;

  // Debug logging
  // eslint-disable-next-line no-console
  console.log("[SCORING] Input metrics:", {
    typingSpeed: typingSpeed.toFixed(2),
    pasteCount,
    pastedChars: pastedCharsTotal,
    keystrokeCount,
    textLength: text.length,
    totalDurationMs
  });

  // Apply deductions based on scoring logic

  // Paste count deduction: -10 per paste
  if (pasteCount > 0) {
    const pasteDeduction = pasteCount * 10;
    score -= pasteDeduction;
    reasons.push(`Paste events detected (${pasteCount} paste${pasteCount > 1 ? "s" : ""}): -${pasteDeduction} points`);
  }

  // Large paste deduction: -20 if > 50 chars
  if (pastedCharsTotal > 50) {
    score -= 20;
    reasons.push(`Large paste detected (${pastedCharsTotal} chars): -20 points`);
  }

  // Very large paste deduction: additional -30 if > 200 chars
  if (pastedCharsTotal > 200) {
    score -= 30;
    reasons.push(`Very large paste detected (${pastedCharsTotal} chars): additional -30 points`);
  }

  // Typing speed deduction: too fast = -15
  if (typingSpeed > 500) {
    score -= 15;
    reasons.push(`Unusually fast typing speed (${typingSpeed.toFixed(1)} chars/min): -15 points`);
  }

  // Typing speed deduction: too slow = -5
  if (typingSpeed > 0 && typingSpeed < 50 && keystrokeCount > 10) {
    score -= 5;
    reasons.push(`Very slow typing speed (${typingSpeed.toFixed(1)} chars/min): -5 points`);
  }

  // Low keystroke count deduction: -10 if < 20 keystrokes
  if (keystrokeCount < 20 && keystrokeCount > 0) {
    score -= 10;
    reasons.push(`Very low keystroke count (${keystrokeCount}): -10 points`);
  }

  // Clamp score between 0 and 100
  score = Math.max(0, Math.min(100, score));

  // Determine classification based on score ranges
  let classification: "Human" | "Suspicious";
  if (score >= 80) {
    classification = "Human";
  } else if (score >= 50) {
    classification = "Suspicious";
  } else {
    classification = "Suspicious";
  }

  // eslint-disable-next-line no-console
  console.log("[SCORING] Final result:", {
    score,
    classification,
    reasons
  });

  return {
    score,
    classification,
    reasons
  };
}

import { type WritingSessionDocument } from "../db/mongo.js";
import type { WithId } from "mongodb";

type Report = {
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
  confidence: number; // 0-100 human-authenticity score
  mlStatus: {
    ready: boolean;
    note: string;
  };
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const labelForScore = (score: number): Report["authenticity"]["label"] => {
  if (score >= 71) return "High";
  if (score >= 36) return "Mixed";
  return "Low";
};

const explanationForScore = (label: Report["authenticity"]["label"], conclusions: string[]) => {
  const detail = conclusions.length > 0 ? conclusions.join("; ") : "No major anomalies detected.";
  if (label === "High") {
    return `The session looks broadly human-authored. ${detail}`;
  }
  if (label === "Mixed") {
    return `The session has a blend of human and automated signals. ${detail}`;
  }
  return `The session shows stronger signs of non-live composition. ${detail}`;
};

export const analyzeSession = (session: WithId<WritingSessionDocument>): Report => {
  const content = session.content ?? "";
  const chars = content.length;
  const words = content.trim() ? content.match(/\b\w+\b/g) ?? [] : [];
  const wordCount = words.length;

  const pasteChars = session.pasteSummary?.totalChars ?? 0;
  const pasteFraction = chars > 0 ? pasteChars / chars : 0;

  const totalKeystrokes = session.timingSummary?.totalKeystrokes ?? 0;
  const keystrokesPerChar = chars > 0 ? totalKeystrokes / chars : 0;

  // sentence length variance
  const sentences = content.split(/[\.\!\?]+/).map((s) => s.trim()).filter(Boolean);
  const sentLens = sentences.map((s) => s.length);
  const mean = sentLens.reduce((a, b) => a + b, 0) / Math.max(1, sentLens.length);
  const variance = sentLens.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / Math.max(1, sentLens.length);
  const sentenceLenVariance = variance;

  // vocabulary diversity (type/token)
  const uniq = new Set(words.map((w) => w.toLowerCase()));
  const vocabDiversity = wordCount > 0 ? uniq.size / wordCount : 0;

  // timing coverage: fraction of chars that have at least one keystroke (heuristic)
  const timingCoverage = chars > 0 ? Math.min(1, totalKeystrokes / Math.max(1, Math.floor(chars * 0.6))) : 0;

  const conclusions: string[] = [];

  if (pasteFraction > 0.2) conclusions.push("Large pasted section detected");
  else if (pasteFraction > 0.06) conclusions.push("Noticeable pasted content detected");

  if (keystrokesPerChar < 0.18) conclusions.push("Keystroke count is low relative to content length");
  if (timingCoverage < 0.22) conclusions.push("Low timing coverage for content — possible imported text");

  if (sentenceLenVariance < 20 && sentenceLenVariance !== 0) conclusions.push("Low sentence-length variability (may indicate generated text)");

  if (vocabDiversity < 0.25 && wordCount > 50) conclusions.push("Low vocabulary diversity for length");

  // Compute component scores (0..1, higher = more human-like)
  const pasteScore = clamp01(1 - pasteFraction * 2.8);
  const keystrokeScore = clamp01(Math.min(1, keystrokesPerChar / 0.95));
  const timingScore = clamp01(Math.pow(timingCoverage, 0.85));
  // sentence variance: higher variance -> more human; normalize by an expected range
  const sentVarScore = clamp01(Math.log(1 + sentenceLenVariance) / Math.log(1 + 400));
  const vocabScore = clamp01((vocabDiversity - 0.15) / 0.6 + 0.5);

  // Weighted combination
  const weight = {
    paste: 0.22,
    keystroke: 0.24,
    timing: 0.18,
    sentenceVar: 0.18,
    vocab: 0.18
  };

  const combined =
    pasteScore * weight.paste +
    keystrokeScore * weight.keystroke +
    timingScore * weight.timing +
    sentVarScore * weight.sentenceVar +
    vocabScore * weight.vocab;

  const confidence = Math.round(clamp01(combined) * 100);
  const label = labelForScore(confidence);
  const breakdown = [
    {
      signal: "Pasted content",
      weight: weight.paste,
      score: Number(pasteScore.toFixed(3)),
      note: pasteFraction > 0 ? `${Math.round(pasteFraction * 100)}% of content appears pasted.` : "No clear paste signal."
    },
    {
      signal: "Typing density",
      weight: weight.keystroke,
      score: Number(keystrokeScore.toFixed(3)),
      note: `Keystrokes per character: ${keystrokesPerChar.toFixed(3)}.`
    },
    {
      signal: "Timing coverage",
      weight: weight.timing,
      score: Number(timingScore.toFixed(3)),
      note: `Coverage: ${(timingCoverage * 100).toFixed(1)}% of expected live typing activity.`
    },
    {
      signal: "Sentence variation",
      weight: weight.sentenceVar,
      score: Number(sentVarScore.toFixed(3)),
      note: `Sentence-length variance: ${sentenceLenVariance.toFixed(2)}.`
    },
    {
      signal: "Vocabulary diversity",
      weight: weight.vocab,
      score: Number(vocabScore.toFixed(3)),
      note: `Type/token diversity: ${vocabDiversity.toFixed(3)}.`
    }
  ];

  const explanation = explanationForScore(label, conclusions);

  return {
    analysisVersion: "heuristic-v2",
    generatedAt: new Date().toISOString(),
    sessionId: session._id.toHexString(),
    authenticity: {
      score: confidence,
      label,
      explanation,
      recommendation:
        label === "High"
          ? "Good evidence of live drafting."
          : label === "Mixed"
            ? "Review highlighted signals before sharing."
            : "Consider collecting a live-drafting sample for comparison."
    },
    metrics: {
      pasteFraction: Number(pasteFraction.toFixed(4)),
      keystrokesPerChar: Number(keystrokesPerChar.toFixed(3)),
      sentenceLenVariance: Number(sentenceLenVariance.toFixed(2)),
      vocabDiversity: Number(vocabDiversity.toFixed(3)),
      timingCoverage: Number(timingCoverage.toFixed(3))
    },
    breakdown,
    conclusions,
    confidence,
    mlStatus: {
      ready: false,
      note: "ML scoring is not yet active; this report uses deterministic heuristics and is ready to be extended with a model inference layer."
    }
  };
};

export type { Report };

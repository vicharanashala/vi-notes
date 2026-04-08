function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

function standardDeviation(values) {
  if (values.length < 2) return 0;
  const mean = average(values);
  const variance = average(values.map((v) => (v - mean) ** 2));
  return Math.sqrt(variance);
}

function tokenizeWords(text) {
  return text 
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, " ")
    .split(/\s+/)
    .filter(Boolean); 
}

function splitSentences(text) {
  return text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildReport(payload) {
  const { text = "", events = [], startedAt, endedAt } = payload;
  const words = tokenizeWords(text);
  const sentences = splitSentences(text);

  const keyEvents = events.filter((e) => e.type === "keydown");
  const deleteEvents = events.filter((e) => e.type === "delete");
  const pasteEvents = events.filter((e) => e.type === "paste");

  const intervals = [];
  for (let i = 1; i < keyEvents.length; i += 1) {
    intervals.push(keyEvents[i].t - keyEvents[i - 1].t);
  }

  const pauses = intervals.filter((gap) => gap > 700);

  const sentenceLengths = sentences.map((sentence) => tokenizeWords(sentence).length);
  const uniqueWords = new Set(words);

  const sessionMs = Math.max(1, (endedAt || Date.now()) - (startedAt || Date.now()));
  const wordsPerMinute = words.length / (sessionMs / 60000);

  const rhythmVariance = standardDeviation(intervals);
  const sentenceVar = standardDeviation(sentenceLengths);
  const lexicalDiversity = words.length ? uniqueWords.size / words.length : 0;

  let score = 85;
  const suspiciousPatterns = [];

  if (pasteEvents.length > 0) {
    score -= Math.min(35, 12 * pasteEvents.length);
    suspiciousPatterns.push("Detected pasted text chunks in the writing session");
  }

  if (words.length > 140 && keyEvents.length < words.length * 2.2) {
    score -= 20;
    suspiciousPatterns.push("Text volume is high relative to recorded key events");
  }

  if (rhythmVariance < 80 && keyEvents.length > 100) {
    score -= 12;
    suspiciousPatterns.push("Typing rhythm appears unusually constant");
  }

  if (sentenceVar < 2.2 && sentences.length >= 6) {
    score -= 10;
    suspiciousPatterns.push("Sentence lengths are unusually uniform");
  }

  if (lexicalDiversity < 0.36 && words.length > 120) {
    score -= 8;
    suspiciousPatterns.push("Vocabulary distribution appears repetitive");
  }

  if (deleteEvents.length < Math.max(1, words.length / 90) && words.length > 180) {
    score -= 8;
    suspiciousPatterns.push("Low correction rate for a long composition");
  }

  score = Math.max(2, Math.min(99, Math.round(score)));

  const confidenceBand = score >= 75 ? "Likely human-authored" : score >= 50 ? "Mixed or assisted" : "Potentially AI-assisted";

  return {
    authenticityScore: score,
    confidenceBand,
    suspiciousPatterns,
    evidence: {
      wordCount: words.length,
      sentenceCount: sentences.length,
      wordsPerMinute: Number(wordsPerMinute.toFixed(1)),
      pauseCount: pauses.length,
      correctionCount: deleteEvents.length,
      pasteCount: pasteEvents.length,
      rhythmVariance: Number(rhythmVariance.toFixed(2)),
      lexicalDiversity: Number(lexicalDiversity.toFixed(3)),
      sentenceLengthVariance: Number(sentenceVar.toFixed(2))
    }
  };
}

module.exports = {
  buildReport
};
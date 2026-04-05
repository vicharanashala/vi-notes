const scoreFeature = (featureName, value) => {
  switch (featureName) {
    case "pasteRatio":
      if (value > 20) return { score: -40, flag: "high_paste_ratio" };
      if (value > 5) return { score: -10, flag: "moderate_paste_ratio" };
      return { score: 0, flag: null };

    case "stdDeviation":
      if (value < 50) return { score: -10, flag: "low_typing_variance" };
      if (value < 100) return { score: -5, flag: "moderate_typing_variance" };
      return { score: 10, flag: null };

    case "pauseCount":
      if (value === 0) return { score: -2, flag: "no_pauses" };
      if (value < 2) return { score: -1, flag: "few_pauses" };
      return { score: 10, flag: null };

    case "backspaceRate":
      if (value < 1) return { score: -3, flag: "no_backspaces" };
      if (value < 5) return { score: -1, flag: "low_backspace_rate" };
      return { score: 10, flag: null };

    case "avgDelay":
      if (value < 220) return { score: -35, flag: "very_fast_typing" };
      if (value < 280) return { score: -10, flag: "fast_typing" };
      return { score: 5, flag: null };

    case "maxPauseDuration":
      if (value > 10000) return { score: -10, flag: "excessive_pause" };
      return { score: 0, flag: null };

    default:
      return { score: 0, flag: null };
  }
};

const calculateConfidence = (score) => {
  if (score >= 20) return "high";
  if (score >= -10) return "medium";
  return "low";
};

const detectBehavior = (features, wordCount = 0) => {
  if (!features || typeof features !== "object") {
    return {
      score: 0,
      flags: ["invalid_input"],
      confidence: "low",
      explanation: "Invalid feature data provided"
    };
  }

  const safeFeatures = {
    pasteRatio: features.pasteRatio || 0,
    stdDeviation: features.stdDeviation || 0,
    pauseCount: features.pauseCount || 0,
    backspaceRate: features.backspaceRate || 0,
    avgDelay: features.avgDelay || 0,
    maxPauseDuration: features.maxPauseDuration || 0
  };

  let totalScore = 50;
  const flags = [];
  let featureScores;

  if (wordCount > 0 && wordCount <= 15) {
    featureScores = {
      pasteRatio: scoreFeature("pasteRatio", safeFeatures.pasteRatio),
      stdDeviation: { score: 0, flag: null },
      pauseCount: { score: 0, flag: null },
      backspaceRate: { score: 0, flag: null },
      avgDelay: { score: 0, flag: null },
      maxPauseDuration: { score: 0, flag: null }
    };

    Object.values(featureScores).forEach(({ score, flag }) => {
      totalScore += score;
      if (flag) flags.push(flag);
    });
  } else {
    featureScores = {
      pasteRatio: scoreFeature("pasteRatio", safeFeatures.pasteRatio),
      stdDeviation: scoreFeature("stdDeviation", safeFeatures.stdDeviation),
      pauseCount: scoreFeature("pauseCount", safeFeatures.pauseCount),
      backspaceRate: scoreFeature("backspaceRate", safeFeatures.backspaceRate),
      avgDelay: scoreFeature("avgDelay", safeFeatures.avgDelay),
      maxPauseDuration: scoreFeature("maxPauseDuration", safeFeatures.maxPauseDuration)
    };

    Object.values(featureScores).forEach(({ score, flag }) => {
      totalScore += score;
      if (flag) flags.push(flag);
    });
  }

  totalScore = Math.max(0, Math.min(100, totalScore));
  const confidence = calculateConfidence(totalScore - 50);
  const explanation = generateExplanation(totalScore, flags, confidence);

  return {
    score: Math.round(totalScore),
    flags: flags,
    confidence: confidence,
    explanation: explanation,
    featureScores: featureScores
  };
};

const generateExplanation = (score, flags, confidence) => {
  if (score >= 80) {
    return "Strong indicators of natural human typing behavior.";
  }

  if (score >= 60) {
    return "Mostly natural typing patterns with some automated characteristics.";
  }

  if (score >= 40) {
    return "Mixed signals - primarily due to low pause/correction behavior.";
  }

  if (score >= 20) {
    return "Suspicious behavior detected; verify for copy/paste or very fast typing.";
  }

  return "Strong indicators of automated or copied content.";
};

// Export for use in backend
module.exports = {
  detectBehavior,
  scoreFeature,
  calculateConfidence,
  generateExplanation
};
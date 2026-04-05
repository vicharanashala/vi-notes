/**
 * Detection Engine Module
 * Rule-based scoring system for behavioral authorship verification
 * Pure functions with no side effects
 */

/**
 * Score a single feature based on suspicious thresholds
 * @param {string} featureName - Name of the feature
 * @param {number} value - Feature value
 * @returns {Object} { score: number, flag: string|null }
 */
const scoreFeature = (featureName, value) => {
  switch (featureName) {
    case "pasteRatio":
      // High paste ratio = suspicious (not typing naturally)
      if (value > 50) return { score: -30, flag: "high_paste_ratio" };
      if (value > 20) return { score: -15, flag: "moderate_paste_ratio" };
      return { score: 0, flag: null };

    case "stdDeviation":
      // Low std deviation = too consistent (bot-like)
      if (value < 50) return { score: -25, flag: "low_typing_variance" };
      if (value < 100) return { score: -10, flag: "moderate_typing_variance" };
      return { score: 10, flag: null }; // Natural variance = good

    case "pauseCount":
      // No pauses = suspicious (no thinking time)
      if (value === 0) return { score: -20, flag: "no_pauses" };
      if (value < 2) return { score: -5, flag: "few_pauses" };
      return { score: 15, flag: null }; // Natural pauses = good

    case "backspaceRate":
      // Low backspace rate = suspicious (no self-corrections)
      if (value < 1) return { score: -15, flag: "no_backspaces" };
      if (value < 5) return { score: -5, flag: "low_backspace_rate" };
      return { score: 10, flag: null }; // Natural corrections = good

    case "avgDelay":
      // Very fast typing = suspicious
      if (value < 100) return { score: -10, flag: "very_fast_typing" };
      // Very slow typing = suspicious
      if (value > 500) return { score: -5, flag: "very_slow_typing" };
      return { score: 5, flag: null }; // Normal speed = good

    case "maxPauseDuration":
      // Very long pauses = suspicious (could be copy-paste)
      if (value > 10000) return { score: -10, flag: "excessive_pause" };
      return { score: 0, flag: null };

    default:
      return { score: 0, flag: null };
  }
};

/**
 * Calculate confidence level based on score
 * @param {number} score - Total score
 * @returns {string} "low" | "medium" | "high"
 */
const calculateConfidence = (score) => {
  if (score >= 20) return "high";      // Strong natural behavior
  if (score >= -10) return "medium";   // Mixed signals
  return "low";                        // Strong suspicious signals
};

/**
 * Detect behavioral patterns from extracted features
 * Main entry point for behavior detection
 * @param {Object} features - Feature object from extractFeatures
 * @returns {Object} Detection result
 */
const detectBehavior = (features) => {
  // Validate input
  if (!features || typeof features !== "object") {
    return {
      score: 0,
      flags: ["invalid_input"],
      confidence: "low",
      explanation: "Invalid feature data provided"
    };
  }

  // Ensure all required features exist with defaults
  const safeFeatures = {
    pasteRatio: features.pasteRatio || 0,
    stdDeviation: features.stdDeviation || 0,
    pauseCount: features.pauseCount || 0,
    backspaceRate: features.backspaceRate || 0,
    avgDelay: features.avgDelay || 0,
    maxPauseDuration: features.maxPauseDuration || 0
  };

  // Start with neutral score (0-100 scale)
  let totalScore = 50; // Neutral starting point
  const flags = [];

  // Score each feature
  const featureScores = {
    pasteRatio: scoreFeature("pasteRatio", safeFeatures.pasteRatio),
    stdDeviation: scoreFeature("stdDeviation", safeFeatures.stdDeviation),
    pauseCount: scoreFeature("pauseCount", safeFeatures.pauseCount),
    backspaceRate: scoreFeature("backspaceRate", safeFeatures.backspaceRate),
    avgDelay: scoreFeature("avgDelay", safeFeatures.avgDelay),
    maxPauseDuration: scoreFeature("maxPauseDuration", safeFeatures.maxPauseDuration)
  };

  // Aggregate scores and collect flags
  Object.values(featureScores).forEach(({ score, flag }) => {
    totalScore += score;
    if (flag) flags.push(flag);
  });

  // Clamp score to 0-100 range
  totalScore = Math.max(0, Math.min(100, totalScore));

  // Calculate confidence
  const confidence = calculateConfidence(totalScore - 50); // Adjust for neutral start

  // Generate explanation
  const explanation = generateExplanation(totalScore, flags, confidence);

  return {
    score: Math.round(totalScore),
    flags: flags,
    confidence: confidence,
    explanation: explanation,
    featureScores: featureScores // For debugging/transparency
  };
};

/**
 * Generate human-readable explanation of detection result
 * @param {number} score - Final score
 * @param {Array} flags - Array of flags
 * @param {string} confidence - Confidence level
 * @returns {string} Explanation text
 */
const generateExplanation = (score, flags, confidence) => {
  if (score >= 80) {
    return "Strong indicators of natural human typing behavior.";
  }

  if (score >= 60) {
    return "Mostly natural typing patterns with some automated characteristics.";
  }

  if (score >= 40) {
    return "Mixed signals - could be human or automated behavior.";
  }

  if (score >= 20) {
    return "Several suspicious patterns detected.";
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
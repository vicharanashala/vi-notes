/**
 * User Baseline Service
 * Manages per-user behavioral profiles and compares current sessions against historical patterns
 * Pure functions with no side effects
 */

/**
 * Initialize a new user baseline
 * @returns {Object} Empty baseline structure
 */
const createBaseline = () => ({
  userId: null,
  sessionCount: 0,
  lastUpdated: null,
  features: {
    avgDelay: { mean: 0, variance: 0, count: 0 },
    stdDeviation: { mean: 0, variance: 0, count: 0 },
    pauseCount: { mean: 0, variance: 0, count: 0 },
    backspaceRate: { mean: 0, variance: 0, count: 0 },
    pasteRatio: { mean: 0, variance: 0, count: 0 },
    maxPauseDuration: { mean: 0, variance: 0, count: 0 }
  }
});

/**
 * Update baseline statistics with new session data
 * Uses Welford's online algorithm for numerically stable variance calculation
 * @param {Object} baseline - Current baseline
 * @param {Object} features - New session features
 * @returns {Object} Updated baseline
 */
const updateBaseline = (baseline, features) => {
  const updated = JSON.parse(JSON.stringify(baseline)); // Deep clone
  updated.sessionCount += 1;
  updated.lastUpdated = new Date().toISOString();

  // Update each feature statistic
  Object.keys(updated.features).forEach(featureName => {
    const currentValue = features[featureName];
    if (typeof currentValue !== 'number' || isNaN(currentValue)) return;

    const stat = updated.features[featureName];
    const count = stat.count + 1;
    const delta = currentValue - stat.mean;
    const mean = stat.mean + delta / count;
    const delta2 = currentValue - mean;
    const variance = stat.variance + delta * delta2;

    stat.mean = mean;
    stat.variance = variance;
    stat.count = count;
  });

  return updated;
};

/**
 * Calculate standard deviation from variance
 * @param {Object} stat - Feature statistic object
 * @returns {number} Standard deviation
 */
const getStdDev = (stat) => {
  if (stat.count < 2) return 0;
  return Math.sqrt(stat.variance / (stat.count - 1));
};

/**
 * Compare current session against user baseline
 * @param {Object} baseline - User's baseline statistics
 * @param {Object} currentFeatures - Current session features
 * @returns {Object} Comparison result
 */
const compareToBaseline = (baseline, currentFeatures) => {
  if (!baseline || baseline.sessionCount < 3) {
    return {
      isAnomalous: false,
      deviations: {},
      confidence: "insufficient_data",
      explanation: "Insufficient baseline data for comparison"
    };
  }

  const deviations = {};
  let totalDeviations = 0;
  let significantDeviations = 0;

  // Compare each feature
  Object.keys(baseline.features).forEach(featureName => {
    const baselineStat = baseline.features[featureName];
    const currentValue = currentFeatures[featureName];

    if (typeof currentValue !== 'number' || isNaN(currentValue)) return;

    const baselineMean = baselineStat.mean;
    const baselineStd = getStdDev(baselineStat);

    if (baselineStd === 0) {
      // No variance in baseline - any deviation is suspicious
      deviations[featureName] = {
        current: currentValue,
        baseline: baselineMean,
        deviation: Math.abs(currentValue - baselineMean),
        zScore: currentValue !== baselineMean ? Infinity : 0,
        isAnomalous: currentValue !== baselineMean
      };
    } else {
      // Calculate z-score (standard deviations from mean)
      const zScore = (currentValue - baselineMean) / baselineStd;
      const isAnomalous = Math.abs(zScore) > 2.5; // 2.5 sigma threshold

      deviations[featureName] = {
        current: currentValue,
        baseline: baselineMean,
        deviation: Math.abs(currentValue - baselineMean),
        zScore: zScore,
        isAnomalous: isAnomalous
      };
    }

    if (deviations[featureName].isAnomalous) {
      significantDeviations++;
    }
    totalDeviations++;
  });

  // Determine overall anomaly status
  const anomalyRatio = significantDeviations / totalDeviations;
  const isAnomalous = anomalyRatio > 0.3; // >30% features are anomalous

  let confidence = "low";
  if (baseline.sessionCount >= 10) confidence = "medium";
  if (baseline.sessionCount >= 20) confidence = "high";

  const explanation = generateBaselineExplanation(isAnomalous, significantDeviations, totalDeviations, confidence);

  return {
    isAnomalous: isAnomalous,
    deviations: deviations,
    confidence: confidence,
    explanation: explanation,
    stats: {
      totalFeatures: totalDeviations,
      anomalousFeatures: significantDeviations,
      anomalyRatio: anomalyRatio,
      baselineSessions: baseline.sessionCount
    }
  };
};

/**
 * Generate explanation for baseline comparison
 * @param {boolean} isAnomalous - Whether behavior is anomalous
 * @param {number} anomalousCount - Number of anomalous features
 * @param {number} totalCount - Total features compared
 * @param {string} confidence - Confidence level
 * @returns {string} Explanation text
 */
const generateBaselineExplanation = (isAnomalous, anomalousCount, totalCount, confidence) => {
  if (isAnomalous) {
    return `Behavior deviates significantly from user baseline (${anomalousCount}/${totalCount} features anomalous). Confidence: ${confidence}.`;
  } else {
    return `Behavior consistent with user baseline (${anomalousCount}/${totalCount} anomalous features). Confidence: ${confidence}.`;
  }
};

/**
 * Get baseline summary for reporting
 * @param {Object} baseline - User baseline
 * @returns {Object} Summary statistics
 */
const getBaselineSummary = (baseline) => {
  if (!baseline || baseline.sessionCount === 0) {
    return {
      sessionCount: 0,
      features: {},
      status: "no_baseline"
    };
  }

  const summary = {
    sessionCount: baseline.sessionCount,
    lastUpdated: baseline.lastUpdated,
    status: baseline.sessionCount >= 20 ? "mature" : baseline.sessionCount >= 5 ? "developing" : "new",
    features: {}
  };

  // Calculate summary for each feature
  Object.keys(baseline.features).forEach(featureName => {
    const stat = baseline.features[featureName];
    summary.features[featureName] = {
      mean: Math.round(stat.mean * 100) / 100,
      stdDev: Math.round(getStdDev(stat) * 100) / 100,
      sampleSize: stat.count
    };
  });

  return summary;
};

// Export for use in backend
module.exports = {
  createBaseline,
  updateBaseline,
  compareToBaseline,
  getBaselineSummary,
  getStdDev
};
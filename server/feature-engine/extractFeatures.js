/**
 * Feature Engineering Module
 * Extracts behavioral features from raw events
 * Pure functions with no side effects
 */

/**
 * Calculate inter-key delays (time between consecutive keydown events)
 * @param {Array} events - Raw event array
 * @returns {Array} Array of delays in milliseconds
 */
const getInterKeyDelays = (events) => {
  const keyEvents = events.filter((e) => e.type === "keydown");
  const delays = [];

  for (let i = 1; i < keyEvents.length; i++) {
    const delay = keyEvents[i].timestamp - keyEvents[i - 1].timestamp;
    delays.push(delay);
  }

  return delays;
};

/**
 * Calculate average inter-key delay
 * @param {Array} delays - Array of delays
 * @returns {Number} Average delay in milliseconds
 */
const calculateAvgDelay = (delays) => {
  if (delays.length === 0) return 0;
  const sum = delays.reduce((acc, d) => acc + d, 0);
  return Math.round((sum / delays.length) * 100) / 100;
};

/**
 * Calculate standard deviation (typing variance)
 * Low std dev = suspicious (too consistent, bot-like)
 * @param {Array} delays - Array of delays
 * @returns {Number} Standard deviation
 */
const calculateStdDeviation = (delays) => {
  if (delays.length === 0) return 0;

  const mean = delays.reduce((acc, d) => acc + d, 0) / delays.length;
  const variance =
    delays.reduce((acc, d) => acc + Math.pow(d - mean, 2), 0) / delays.length;
  const stdDev = Math.sqrt(variance);

  return Math.round(stdDev * 100) / 100;
};

/**
 * Count pauses (delays > 2000ms)
 * Indicates thinking/natural behavior
 * @param {Array} delays - Array of delays
 * @returns {Number} Count of pauses
 */
const getPauseCount = (delays) => {
  return delays.filter((d) => d > 2000).length;
};

/**
 * Get maximum pause duration
 * @param {Array} delays - Array of delays
 * @returns {Number} Maximum delay in milliseconds
 */
const getMaxPauseDuration = (delays) => {
  if (delays.length === 0) return 0;
  return Math.max(...delays);
};

/**
 * Calculate backspace rate (percentage of backspace events)
 * Low rate = suspicious (no self-corrections)
 * @param {Array} events - Raw event array
 * @returns {Number} Percentage 0-100
 */
const getBackspaceRate = (events) => {
  if (events.length === 0) return 0;

  const backspaceEvents = events.filter((e) => e.key === "Backspace");
  const rate = (backspaceEvents.length / events.length) * 100;

  return Math.round(rate * 100) / 100;
};

/**
 * Calculate paste ratio (percentage of paste events)
 * High paste ratio = suspicious (not typing naturally)
 * @param {Array} events - Raw event array
 * @returns {Number} Percentage 0-100
 */
const getPasteRatio = (events) => {
  if (events.length === 0) return 0;

  const pasteEvents = events.filter((e) => e.type === "paste");
  const ratio = (pasteEvents.length / events.length) * 100;

  return Math.round(ratio * 100) / 100;
};

/**
 * Extract all features from raw events
 * Main entry point for feature extraction
 * @param {Array} events - Raw event array
 * @returns {Object} Feature object
 */
const extractFeatures = (events) => {
  // Validate input
  if (!Array.isArray(events) || events.length === 0) {
    return {
      interKeyDelay: [],
      avgDelay: 0,
      stdDeviation: 0,
      pauseCount: 0,
      maxPauseDuration: 0,
      backspaceRate: 0,
      pasteRatio: 0,
      sampleSize: 0,
    };
  }

  const delays = getInterKeyDelays(events);

  return {
    interKeyDelay: delays,
    avgDelay: calculateAvgDelay(delays),
    stdDeviation: calculateStdDeviation(delays),
    pauseCount: getPauseCount(delays),
    maxPauseDuration: getMaxPauseDuration(delays),
    backspaceRate: getBackspaceRate(events),
    pasteRatio: getPasteRatio(events),
    sampleSize: events.length, // Metadata: total events processed
  };
};

// Export for use in backend
module.exports = {
  extractFeatures,
  getInterKeyDelays,
  calculateAvgDelay,
  calculateStdDeviation,
  getPauseCount,
  getMaxPauseDuration,
  getBackspaceRate,
  getPasteRatio,
};

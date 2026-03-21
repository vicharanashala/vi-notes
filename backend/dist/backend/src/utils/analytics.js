"use strict";
/**
 * Utility function to calculate typing statistics
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateAverageKeyInterval = exports.countEdits = exports.calculateAveragePauseDuration = exports.detectPauses = exports.calculateStandardDeviation = exports.calculateTypingSpeed = void 0;
/**
 * Calculate average typing speed in Words Per Minute (WPM)
 * Assuming average word length of 5 characters
 */
const calculateTypingSpeed = (totalKeystrokes, durationMs) => {
    if (durationMs === 0)
        return 0;
    const durationMinutes = durationMs / 1000 / 60;
    const avgCharsPerWord = 5;
    const words = totalKeystrokes / avgCharsPerWord;
    return Math.round(words / durationMinutes);
};
exports.calculateTypingSpeed = calculateTypingSpeed;
/**
 * Calculate standard deviation of inter-keystroke delays
 * Lower values indicate more consistent (potentially AI) typing
 */
const calculateStandardDeviation = (delays) => {
    if (delays.length === 0)
        return 0;
    const mean = delays.reduce((a, b) => a + b, 0) / delays.length;
    const variance = delays.reduce((sum, delay) => sum + Math.pow(delay - mean, 2), 0) /
        delays.length;
    return Math.sqrt(variance);
};
exports.calculateStandardDeviation = calculateStandardDeviation;
/**
 * Detect pauses (delays > threshold) in typing
 */
const detectPauses = (keystrokes, pauseThreshold = 500) => {
    const pauses = keystrokes
        .filter((ks) => ks.delay > pauseThreshold)
        .map((ks) => ks.delay);
    return {
        count: pauses.length,
        durations: pauses,
    };
};
exports.detectPauses = detectPauses;
/**
 * Calculate average pause duration
 */
const calculateAveragePauseDuration = (delays) => {
    if (delays.length === 0)
        return 0;
    const pauseDelays = delays.filter((d) => d > 500);
    if (pauseDelays.length === 0)
        return 0;
    return Math.round(pauseDelays.reduce((a, b) => a + b, 0) / pauseDelays.length);
};
exports.calculateAveragePauseDuration = calculateAveragePauseDuration;
/**
 * Count backspaces and deletes
 */
const countEdits = (keystrokes) => {
    let backspace = 0;
    let deleteCount = 0;
    keystrokes.forEach((ks) => {
        if (ks.key === 'Backspace')
            backspace++;
        if (ks.key === 'Delete')
            deleteCount++;
    });
    return { backspace, delete: deleteCount };
};
exports.countEdits = countEdits;
/**
 * Calculate average time between keystrokes
 */
const calculateAverageKeyInterval = (delays) => {
    if (delays.length === 0)
        return 0;
    return Math.round(delays.reduce((a, b) => a + b, 0) / delays.length);
};
exports.calculateAverageKeyInterval = calculateAverageKeyInterval;
//# sourceMappingURL=analytics.js.map
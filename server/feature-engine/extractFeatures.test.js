/**
 * Test suite for Feature Extraction Engine
 * Run with: node server/feature-engine/extractFeatures.test.js
 */

const {
  extractFeatures,
  getInterKeyDelays,
  calculateAvgDelay,
  calculateStdDeviation,
  getPauseCount,
  getMaxPauseDuration,
  getBackspaceRate,
  getPasteRatio,
} = require("./extractFeatures");

// Test helper
const assert = (condition, message) => {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`✅ PASSED: ${message}`);
};

// Mock event data
const mockEvents = [
  { type: "keydown", key: "M", timestamp: 1000 },
  { type: "keyup", key: "M", timestamp: 1050 },
  { type: "keydown", key: "e", timestamp: 1100 }, // 100ms delay
  { type: "keyup", key: "e", timestamp: 1150 },
  { type: "keydown", key: "l", timestamp: 1200 }, // 100ms delay
  { type: "keyup", key: "l", timestamp: 1250 },
  { type: "keydown", key: "l", timestamp: 1300 }, // 100ms delay
  { type: "keyup", key: "l", timestamp: 1350 },
  { type: "keydown", key: "o", timestamp: 3400 }, // 2100ms delay (pause)
  { type: "keyup", key: "o", timestamp: 3450 },
  { type: "keydown", key: "Backspace", timestamp: 3500 }, // 100ms delay
  { type: "keyup", key: "Backspace", timestamp: 3550 },
  { type: "paste", pasteLength: 50, timestamp: 4000 },
];

// Run tests
console.log("\n🧪 Running Feature Extraction Tests...\n");

// Test 1: Inter-key delays
const delays = getInterKeyDelays(mockEvents);
assert(delays.length === 5, "getInterKeyDelays returns 5 inter-key delays");
assert(delays[0] === 100, "First delay is 100ms");
assert(delays[3] === 2100, "Fourth delay is 2100ms (pause)");

// Test 2: Average delay
const avgDelay = calculateAvgDelay(delays);
assert(avgDelay === 500, "Average delay is 500ms");

// Test 3: Standard deviation
const stdDev = calculateStdDeviation(delays);
assert(stdDev === 800, "Std deviation is 800 for variable typing");

// Test 4: Pause count
const pauseCount = getPauseCount(delays);
assert(pauseCount === 1, "Pause count is 1 (one delay > 2000ms)");

// Test 5: Max pause duration
const maxPause = getMaxPauseDuration(delays);
assert(maxPause === 2100, "Max pause duration is 2100ms");

// Test 6: Backspace rate
const backspaceRate = getBackspaceRate(mockEvents);
assert(backspaceRate > 0 && backspaceRate < 100, "Backspace rate is between 0-100%");

// Test 7: Paste ratio
const pasteRatio = getPasteRatio(mockEvents);
assert(pasteRatio > 0 && pasteRatio < 100, "Paste ratio is between 0-100%");

// Test 8: Full feature extraction
const features = extractFeatures(mockEvents);
assert(features.sampleSize === mockEvents.length, "Sample size matches event count");
assert(
  features.interKeyDelay.length === 5,
  "Feature object has correct inter-key delays"
);
assert(features.avgDelay > 0, "Avg delay is calculated");
assert(features.stdDeviation > 0, "Std deviation is calculated");
assert(features.pauseCount === 1, "Pause count is correct");
assert(features.maxPauseDuration === 2100, "Max pause is correct");

// Test 9: Empty input
const emptyFeatures = extractFeatures([]);
assert(emptyFeatures.sampleSize === 0, "Empty input returns zero features");
assert(Array.isArray(emptyFeatures.interKeyDelay), "Empty input returns empty array");

// Test 10: Null input
const nullFeatures = extractFeatures(null);
assert(nullFeatures.sampleSize === 0, "Null input returns zero features");

console.log("\n✨ All tests passed!\n");

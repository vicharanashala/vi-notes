/**
 * Test suite for Baseline Service
 * Run with: node server/baseline/baselineService.test.js
 */

const {
  createBaseline,
  updateBaseline,
  compareToBaseline,
  getBaselineSummary,
  getStdDev
} = require("./baselineService");

// Test helper
const assert = (condition, message) => {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`✅ PASSED: ${message}`);
};

// Test 1: Create baseline
const baseline = createBaseline();
assert(baseline.sessionCount === 0, "New baseline has zero sessions");
assert(baseline.features.avgDelay.mean === 0, "New baseline features initialized to zero");
assert(Object.keys(baseline.features).length === 6, "Baseline has all 6 features");

// Test 2: Update baseline with single session
const session1 = {
  avgDelay: 200,
  stdDeviation: 50,
  pauseCount: 2,
  backspaceRate: 5,
  pasteRatio: 0,
  maxPauseDuration: 3000
};

const updated1 = updateBaseline(baseline, session1);
assert(updated1.sessionCount === 1, "Baseline updated with one session");
assert(updated1.features.avgDelay.mean === 200, "First session sets mean correctly");
assert(updated1.features.avgDelay.count === 1, "Count incremented");

// Test 3: Update baseline with multiple sessions
const session2 = {
  avgDelay: 250,
  stdDeviation: 60,
  pauseCount: 3,
  backspaceRate: 7,
  pasteRatio: 2,
  maxPauseDuration: 4000
};

const session3 = {
  avgDelay: 180,
  stdDeviation: 40,
  pauseCount: 1,
  backspaceRate: 3,
  pasteRatio: 1,
  maxPauseDuration: 2000
};

let currentBaseline = updated1;
currentBaseline = updateBaseline(currentBaseline, session2);
currentBaseline = updateBaseline(currentBaseline, session3);

assert(currentBaseline.sessionCount === 3, "Baseline has 3 sessions");
assert(Math.abs(currentBaseline.features.avgDelay.mean - 210) < 1, "Average delay mean calculated correctly");

// Test 4: Compare to baseline (developing baseline)
const comparison1 = compareToBaseline(currentBaseline, session1);
assert(comparison1.isAnomalous === false, "3 sessions allows comparison but may not flag anomalies");
assert(comparison1.confidence === "low", "3 sessions gives low confidence");

// Test 5: Add more sessions to build baseline
for (let i = 0; i < 7; i++) {
  const variedSession = {
    avgDelay: 200 + (Math.random() - 0.5) * 100, // 150-250 range
    stdDeviation: 50 + (Math.random() - 0.5) * 20, // 40-60 range
    pauseCount: 2 + Math.floor(Math.random() * 3), // 2-4 range
    backspaceRate: 5 + (Math.random() - 0.5) * 4, // 3-7 range
    pasteRatio: Math.random() * 2, // 0-2 range
    maxPauseDuration: 3000 + (Math.random() - 0.5) * 2000 // 2000-4000 range
  };
  currentBaseline = updateBaseline(currentBaseline, variedSession);
}

assert(currentBaseline.sessionCount === 10, "Baseline built to 10 sessions");

// Test 6: Compare normal session to baseline
const normalSession = {
  avgDelay: 210,
  stdDeviation: 52,
  pauseCount: 2,
  backspaceRate: 5,
  pasteRatio: 0.5,
  maxPauseDuration: 3200
};

const comparison2 = compareToBaseline(currentBaseline, normalSession);
assert(comparison2.isAnomalous === false, "Normal session not flagged as anomalous");
assert(comparison2.confidence === "medium", "10 sessions gives medium confidence");
assert(comparison2.stats.baselineSessions === 10, "Comparison includes session count");

// Test 7: Compare anomalous session to baseline
const anomalousSession = {
  avgDelay: 50, // Very fast (way below baseline)
  stdDeviation: 5, // Very consistent (way below baseline)
  pauseCount: 0, // No pauses (below baseline)
  backspaceRate: 0, // No corrections (below baseline)
  pasteRatio: 90, // High paste (way above baseline)
  maxPauseDuration: 15000 // Very long pause (above baseline)
};

const comparison3 = compareToBaseline(currentBaseline, anomalousSession);
assert(comparison3.isAnomalous === true, "Anomalous session flagged correctly");
assert(comparison3.stats.anomalousFeatures >= 3, "Multiple features flagged as anomalous");

// Test 8: Get baseline summary
const summary = getBaselineSummary(currentBaseline);
assert(summary.sessionCount === 10, "Summary includes session count");
assert(summary.status === "developing", "10 sessions = developing status");
assert(Object.keys(summary.features).length === 6, "Summary includes all features");
assert(typeof summary.features.avgDelay.mean === "number", "Feature means are numbers");

// Test 9: Empty baseline summary
const emptySummary = getBaselineSummary(createBaseline());
assert(emptySummary.sessionCount === 0, "Empty baseline has zero sessions");
assert(emptySummary.status === "no_baseline", "Empty baseline has no_baseline status");

// Test 10: Standard deviation calculation
const testStat = { mean: 100, variance: 400, count: 5 }; // variance=400, n-1=4, std=sqrt(400/4)=10
assert(getStdDev(testStat) === 10, "Standard deviation calculated correctly");

// Test 11: Edge cases
const nullComparison = compareToBaseline(null, session1);
assert(nullComparison.isAnomalous === false, "Null baseline handled gracefully");

const invalidFeatures = { avgDelay: "invalid", stdDeviation: null };
const invalidUpdate = updateBaseline(currentBaseline, invalidFeatures);
assert(invalidUpdate.sessionCount === currentBaseline.sessionCount + 1, "Invalid features don't break update");

console.log("\n✨ All baseline service tests passed!\n");

// Show example results
console.log("Example Results:");
console.log("Baseline after 10 sessions:", {
  sessions: currentBaseline.sessionCount,
  avgDelay: Math.round(currentBaseline.features.avgDelay.mean),
  stdDev: Math.round(getStdDev(currentBaseline.features.avgDelay))
});

console.log("Normal session comparison:", {
  anomalous: comparison2.isAnomalous,
  confidence: comparison2.confidence,
  anomalousFeatures: comparison2.stats.anomalousFeatures
});

console.log("Anomalous session comparison:", {
  anomalous: comparison3.isAnomalous,
  confidence: comparison3.confidence,
  anomalousFeatures: comparison3.stats.anomalousFeatures
});
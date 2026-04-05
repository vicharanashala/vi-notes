/**
 * Test suite for Detection Engine
 * Run with: node server/detection-engine/detectBehavior.test.js
 */

const {
  detectBehavior,
  scoreFeature,
  calculateConfidence,
  generateExplanation,
} = require("./detectBehavior");

// Test helper
const assert = (condition, message) => {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`✅ PASSED: ${message}`);
};

// Test 1: Natural human behavior (should score high)
const naturalFeatures = {
  pasteRatio: 5,        // Low paste usage
  stdDeviation: 200,    // Good variance
  pauseCount: 3,        // Natural pauses
  backspaceRate: 8,     // Natural corrections
  avgDelay: 250,        // Normal speed
  maxPauseDuration: 3000 // Reasonable pause
};

const naturalResult = detectBehavior(naturalFeatures);
assert(naturalResult.score >= 70, "Natural behavior scores high");
assert(naturalResult.confidence === "high", "Natural behavior has high confidence");
assert(naturalResult.flags.length === 0, "Natural behavior has no flags");

// Test 2: Suspicious bot-like behavior (should score low)
const botFeatures = {
  pasteRatio: 80,       // High paste usage
  stdDeviation: 20,     // Very low variance (too consistent)
  pauseCount: 0,        // No pauses
  backspaceRate: 0,     // No corrections
  avgDelay: 50,         // Very fast
  maxPauseDuration: 100 // No long pauses
};

const botResult = detectBehavior(botFeatures);
assert(botResult.score <= 30, "Bot behavior scores low");
assert(botResult.confidence === "low", "Bot behavior has low confidence");
assert(botResult.flags.length >= 3, "Bot behavior has multiple flags");

// Test 3: Individual feature scoring
assert(scoreFeature("pasteRatio", 80).score === -30, "High paste ratio penalty");
assert(scoreFeature("stdDeviation", 20).score === -25, "Low variance penalty");
assert(scoreFeature("pauseCount", 0).score === -20, "No pauses penalty");
assert(scoreFeature("backspaceRate", 0).score === -15, "No backspaces penalty");

// Test 4: Confidence calculation
assert(calculateConfidence(25) === "high", "High score = high confidence");
assert(calculateConfidence(5) === "medium", "Medium score = medium confidence");
assert(calculateConfidence(-15) === "low", "Low score = low confidence");

// Test 5: Edge cases
const emptyResult = detectBehavior(null);
assert(emptyResult.score === 0, "Null input returns zero score");
assert(emptyResult.flags.includes("invalid_input"), "Null input has invalid_input flag");

const invalidResult = detectBehavior({});
assert(invalidResult.score === 0, "Empty object returns zero score (all suspicious flags)");

// Test 6: Score clamping
const extremeFeatures = {
  pasteRatio: 0,
  stdDeviation: 1000, // Very high variance
  pauseCount: 10,     // Many pauses
  backspaceRate: 20,  // High corrections
  avgDelay: 300,
  maxPauseDuration: 1000
};

const extremeResult = detectBehavior(extremeFeatures);
assert(extremeResult.score <= 100, "Score clamped to max 100");
assert(extremeResult.score >= 0, "Score clamped to min 0");

// Test 7: Explanation generation
assert(generateExplanation(85, [], "high").includes("Strong indicators"), "High score explanation");
assert(generateExplanation(25, ["low_typing_variance"], "low").includes("Several suspicious patterns"), "Low score explanation");

// Test 8: Mixed behavior
const mixedFeatures = {
  pasteRatio: 30,      // Moderate paste
  stdDeviation: 75,    // Borderline variance
  pauseCount: 1,       // Few pauses
  backspaceRate: 2,    // Low corrections
  avgDelay: 400,       // Slow typing
  maxPauseDuration: 15000 // Very long pause
};

const mixedResult = detectBehavior(mixedFeatures);
assert(mixedResult.score >= 5 && mixedResult.score <= 25, "Mixed behavior scores low (many suspicious flags)");
assert(mixedResult.confidence === "low", "Mixed behavior has low confidence");
assert(mixedResult.flags.length >= 4, "Mixed behavior has multiple flags");

console.log("\n✨ All detection engine tests passed!\n");

// Show example outputs
console.log("Example Results:");
console.log("Natural behavior:", naturalResult.score, naturalResult.confidence, naturalResult.flags);
console.log("Bot behavior:", botResult.score, botResult.confidence, botResult.flags);
console.log("Mixed behavior:", mixedResult.score, mixedResult.confidence, mixedResult.flags);
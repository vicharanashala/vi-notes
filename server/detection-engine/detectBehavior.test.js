const {
  detectBehavior,
  scoreFeature,
  calculateConfidence,
  generateExplanation,
} = require("./detectBehavior");

const assert = (condition, message) => {
  if (!condition) {
    console.error(`FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`PASSED: ${message}`);
};

const naturalFeatures = {
  pasteRatio: 5,
  stdDeviation: 200,
  pauseCount: 3,
  backspaceRate: 8,
  avgDelay: 250,
  maxPauseDuration: 3000
};

const naturalResult = detectBehavior(naturalFeatures);
assert(naturalResult.score >= 70, "Natural behavior scores high");
assert(naturalResult.confidence === "high", "Natural behavior has high confidence");
assert(naturalResult.flags.length === 0, "Natural behavior has no flags");

const botFeatures = {
  pasteRatio: 80,
  stdDeviation: 20,
  pauseCount: 0,
  backspaceRate: 0,
  avgDelay: 50,
  maxPauseDuration: 100
};

const botResult = detectBehavior(botFeatures);
assert(botResult.score <= 30, "Bot behavior scores low");
assert(botResult.confidence === "low", "Bot behavior has low confidence");
assert(botResult.flags.length >= 3, "Bot behavior has multiple flags");

assert(scoreFeature("pasteRatio", 80).score === -30, "High paste ratio penalty");
assert(scoreFeature("stdDeviation", 20).score === -25, "Low variance penalty");
assert(scoreFeature("pauseCount", 0).score === -20, "No pauses penalty");
assert(scoreFeature("backspaceRate", 0).score === -15, "No backspaces penalty");

assert(calculateConfidence(25) === "high", "High score = high confidence");
assert(calculateConfidence(5) === "medium", "Medium score = medium confidence");
assert(calculateConfidence(-15) === "low", "Low score = low confidence");

const emptyResult = detectBehavior(null);
assert(emptyResult.score === 0, "Null input returns zero score");
assert(emptyResult.flags.includes("invalid_input"), "Null input has invalid_input flag");

const invalidResult = detectBehavior({});
assert(invalidResult.score === 0, "Empty object returns zero score (all suspicious flags)");

const extremeFeatures = {
  pasteRatio: 0,
  stdDeviation: 1000,
  pauseCount: 10,
  backspaceRate: 20,
  avgDelay: 300,
  maxPauseDuration: 1000
};

const extremeResult = detectBehavior(extremeFeatures);
assert(extremeResult.score <= 100, "Score clamped to max 100");
assert(extremeResult.score >= 0, "Score clamped to min 0");

assert(generateExplanation(85, [], "high").includes("Strong indicators"), "High score explanation");
assert(generateExplanation(25, ["low_typing_variance"], "low").includes("Several suspicious patterns"), "Low score explanation");

const mixedFeatures = {
  pasteRatio: 30,
  stdDeviation: 75,
  pauseCount: 1,
  backspaceRate: 2,
  avgDelay: 400,
  maxPauseDuration: 15000
};

const mixedResult = detectBehavior(mixedFeatures);
assert(mixedResult.score >= 5 && mixedResult.score <= 25, "Mixed behavior scores low (many suspicious flags)");
assert(mixedResult.confidence === "low", "Mixed behavior has low confidence");
assert(mixedResult.flags.length >= 4, "Mixed behavior has multiple flags");

console.log("\nAll detection engine tests passed!\n");

console.log("Example Results:");
console.log("Natural behavior:", naturalResult.score, naturalResult.confidence, naturalResult.flags);
console.log("Bot behavior:", botResult.score, botResult.confidence, botResult.flags);
console.log("Mixed behavior:", mixedResult.score, mixedResult.confidence, mixedResult.flags);
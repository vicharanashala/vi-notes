# Detection Engine Layer

Rule-based scoring system that analyzes extracted features to detect suspicious behavioral patterns.

## Architecture

**Pure Functions Only** — No side effects, fully testable and composable.

## Scoring Rules

| Feature | Suspicious Threshold | Penalty | Flag |
|---------|---------------------|---------|------|
| **pasteRatio** | >50% | -30 | `high_paste_ratio` |
| | >20% | -15 | `moderate_paste_ratio` |
| **stdDeviation** | <50ms | -25 | `low_typing_variance` |
| | <100ms | -10 | `moderate_typing_variance` |
| **pauseCount** | =0 | -20 | `no_pauses` |
| | <2 | -5 | `few_pauses` |
| **backspaceRate** | <1% | -15 | `no_backspaces` |
| | <5% | -5 | `low_backspace_rate` |
| **avgDelay** | <100ms | -10 | `very_fast_typing` |
| | >500ms | -5 | `very_slow_typing` |
| **maxPauseDuration** | >10s | -10 | `excessive_pause` |

## Output Format

```javascript
{
  score: 85,                    // 0-100 (higher = more natural)
  flags: [],                    // Array of suspicious behavior flags
  confidence: "high",           // "low" | "medium" | "high"
  explanation: "Strong indicators of natural human typing behavior.",
  featureScores: {              // Individual feature scoring (for debugging)
    pasteRatio: { score: 0, flag: null },
    stdDeviation: { score: 10, flag: null },
    // ... etc
  }
}
```

## Confidence Levels

- **High (≥70)**: Strong natural behavior indicators
- **Medium (30-69)**: Mixed signals, unclear
- **Low (<30)**: Strong suspicious indicators

## Quick Start

### Detect Behavior
```javascript
const { detectBehavior } = require('./detectBehavior');

const features = {
  pasteRatio: 5,
  stdDeviation: 200,
  pauseCount: 3,
  backspaceRate: 8,
  avgDelay: 250,
  maxPauseDuration: 3000
};

const result = detectBehavior(features);
console.log(result.score);     // 90
console.log(result.confidence); // "high"
console.log(result.flags);     // []
```

### Individual Feature Scoring
```javascript
const { scoreFeature } = require('./detectBehavior');

const pasteScore = scoreFeature("pasteRatio", 80);
console.log(pasteScore); // { score: -30, flag: "high_paste_ratio" }
```

## API Reference

### `detectBehavior(features)` → Object
Main entry point. Analyzes all features and returns detection result.

**Input:** Feature object from `extractFeatures()`  
**Output:** Detection result with score, flags, confidence, and explanation

### `scoreFeature(featureName, value)` → Object
Score individual feature.

**Input:** Feature name and value  
**Output:** `{ score: number, flag: string|null }`

### `calculateConfidence(score)` → string
Convert score to confidence level.

### `generateExplanation(score, flags, confidence)` → string
Generate human-readable explanation.

## Example Results

### Natural Human Behavior
```javascript
Input: { pasteRatio: 5, stdDeviation: 200, pauseCount: 3, backspaceRate: 8, avgDelay: 250, maxPauseDuration: 3000 }
Output: { score: 90, flags: [], confidence: "high", explanation: "Strong indicators..." }
```

### Suspicious Bot Behavior
```javascript
Input: { pasteRatio: 80, stdDeviation: 20, pauseCount: 0, backspaceRate: 0, avgDelay: 50, maxPauseDuration: 100 }
Output: { score: 0, flags: ["high_paste_ratio", "low_typing_variance", ...], confidence: "low", explanation: "Strong indicators of automated..." }
```

## Design Principles

1. **Rule-Based**: Clear, auditable scoring rules
2. **Composable**: Individual feature scoring functions
3. **Transparent**: Feature scores included in output
4. **Robust**: Handles missing/invalid input gracefully
5. **Explainable**: Human-readable explanations

## Testing

Run comprehensive test suite:
```bash
node server/detection-engine/detectBehavior.test.js
```

Tests cover:
- Natural vs suspicious behavior detection
- Individual feature scoring
- Edge cases (null, empty input)
- Score clamping (0-100 range)
- Confidence calculation
- Explanation generation

## Integration

Ready to integrate with:
- **Feature Engineering** (Step 1) ✅
- **User Baseline** (Step 3) - Compare against user norms
- **Database** (Step 4) - Store detection results
- **Report API** (Step 5) - Generate final reports
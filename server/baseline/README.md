# User Baseline System

Tracks per-user behavioral profiles and compares current sessions against historical patterns using statistical analysis.

## Architecture

**Pure Functions Only** — No side effects, fully testable and composable.

## Core Concepts

### Baseline Statistics
Each user has a baseline profile with statistical measures for each behavioral feature:
- **Mean**: Average value across sessions
- **Variance**: Spread of values (calculated using Welford's online algorithm)
- **Count**: Number of sessions contributing to statistic

### Anomaly Detection
Compares current session against baseline using:
- **Z-Score**: Standard deviations from user's mean
- **Threshold**: >2.5σ flags as anomalous
- **Ratio**: >30% anomalous features = overall anomaly

### Confidence Levels
- **High**: ≥20 baseline sessions
- **Medium**: ≥10 baseline sessions  
- **Low**: ≥3 baseline sessions
- **Insufficient**: <3 baseline sessions

## Quick Start

### Create and Update Baseline
```javascript
const { createBaseline, updateBaseline } = require('./baselineService');

let baseline = createBaseline();
baseline.userId = "user123";

const sessionFeatures = {
  avgDelay: 200,
  stdDeviation: 50,
  pauseCount: 2,
  backspaceRate: 5,
  pasteRatio: 0,
  maxPauseDuration: 3000
};

baseline = updateBaseline(baseline, sessionFeatures);
console.log(baseline.sessionCount); // 1
```

### Compare Session to Baseline
```javascript
const { compareToBaseline } = require('./baselineService');

const comparison = compareToBaseline(baseline, sessionFeatures);
console.log(comparison.isAnomalous);    // false (normal)
console.log(comparison.confidence);     // "low" | "medium" | "high"
console.log(comparison.explanation);    // "Behavior consistent with user baseline..."
```

## API Reference

### `createBaseline()` → Object
Initialize empty baseline structure.

### `updateBaseline(baseline, features)` → Object
Update baseline with new session data using numerically stable variance calculation.

### `compareToBaseline(baseline, features)` → Object
Compare current session against user's baseline.

**Output:**
```javascript
{
  isAnomalous: false,
  deviations: {
    avgDelay: {
      current: 200,
      baseline: 210,
      deviation: 10,
      zScore: -0.5,
      isAnomalous: false
    },
    // ... other features
  },
  confidence: "medium",
  explanation: "Behavior consistent with user baseline (0/6 anomalous features).",
  stats: {
    totalFeatures: 6,
    anomalousFeatures: 0,
    anomalyRatio: 0,
    baselineSessions: 15
  }
}
```

### `getBaselineSummary(baseline)` → Object
Get human-readable baseline statistics.

### `getStdDev(stat)` → Number
Calculate standard deviation from variance statistic.

## Example Workflow

```javascript
// 1. Create baseline for new user
let baseline = createBaseline();
baseline.userId = "alice";

// 2. Update with multiple sessions
const sessions = [/* array of session features */];
sessions.forEach(features => {
  baseline = updateBaseline(baseline, features);
});

// 3. Compare new session
const newSession = { avgDelay: 180, /* ... */ };
const result = compareToBaseline(baseline, newSession);

if (result.isAnomalous) {
  console.log("⚠️  Suspicious behavior detected!");
  console.log(result.explanation);
}
```

## Statistical Methods

### Welford's Online Algorithm
Used for numerically stable variance calculation:
- **Advantage**: Single-pass, handles streaming data
- **Formula**: `variance = variance + delta * (value - newMean)`

### Z-Score Anomaly Detection
- **Formula**: `z = (value - mean) / stdDev`
- **Threshold**: |z| > 2.5σ (99.7% confidence interval)
- **Edge Case**: Zero variance = any deviation flagged

## Features Tracked

| Feature | Statistical Tracking | Anomaly Logic |
|---------|---------------------|---------------|
| **avgDelay** | Mean ± variance | Z-score deviation |
| **stdDeviation** | Mean ± variance | Z-score deviation |
| **pauseCount** | Mean ± variance | Z-score deviation |
| **backspaceRate** | Mean ± variance | Z-score deviation |
| **pasteRatio** | Mean ± variance | Z-score deviation |
| **maxPauseDuration** | Mean ± variance | Z-score deviation |

## Confidence Progression

```
Sessions | Status      | Confidence
---------|-------------|-----------
0-2      | no_baseline | N/A
3-9      | new         | low
10-19    | developing  | medium
20+      | mature      | high
```

## Testing

Run comprehensive test suite:
```bash
node server/baseline/baselineService.test.js
```

Tests cover:
- Baseline creation and updates
- Statistical calculations (mean, variance, std dev)
- Anomaly detection with various scenarios
- Confidence level progression
- Edge cases (null input, insufficient data)
- Z-score calculations

## Integration Points

Ready to integrate with:
- **Database Layer** (Step 4) - Persist baselines
- **Detection Engine** (Step 2) - Combine rule-based + statistical analysis
- **Report System** (Step 5) - Include baseline comparison in reports

## Design Principles

1. **Statistical Rigor**: Welford's algorithm for numerical stability
2. **Progressive Learning**: Baselines improve with more sessions
3. **Transparent Scoring**: Z-scores and deviations included in output
4. **Robust Handling**: Graceful degradation with missing data
5. **Composable**: Pure functions for easy testing and reuse
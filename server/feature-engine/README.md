# Feature Engineering Layer

Extracts behavioral features from raw keyboard/editing events for behavioral analysis.

## Architecture

**Pure Functions Only** — No side effects, fully testable and composable.

## Features Extracted

| Feature | Type | Description | Use Case |
|---------|------|-------------|----------|
| **interKeyDelay** | Array | Time (ms) between consecutive key presses | Raw data for analysis |
| **avgDelay** | Number | Average inter-key delay | Baseline typing speed |
| **stdDeviation** | Number | Variance in typing speed | Low values = suspicious (bot-like) |
| **pauseCount** | Number | Delays > 2000ms | Natural thinking behavior |
| **maxPauseDuration** | Number | Longest pause | Overall break patterns |
| **backspaceRate** | % | % of backspace events | Low rate = suspicious (no corrections) |
| **pasteRatio** | % | % of paste events | High ratio = suspicious (not typing) |

## Quick Start

### Extract Features
```javascript
const { extractFeatures } = require('./extractFeatures');

const events = [
  { type: 'keydown', key: 'a', timestamp: 1000 },
  { type: 'keydown', key: 'b', timestamp: 1100 },
  { type: 'paste', pasteLength: 50, timestamp: 2000 }
];

const features = extractFeatures(events);
console.log(features);
/**
{
  interKeyDelay: [100],
  avgDelay: 100,
  stdDeviation: 0,
  pauseCount: 0,
  maxPauseDuration: 100,
  backspaceRate: 0,
  pasteRatio: 33.33,
  sampleSize: 3
}
*/
```

### Run Tests
```bash
node server/feature-engine/extractFeatures.test.js
```

## API Reference

### `extractFeatures(events)` → Object
Main entry point. Computes all features.

**Input:** Array of event objects  
**Output:** Feature object with all computed values

### Individual Extractors

All functions are exported for composition:
- `getInterKeyDelays(events)` → Array
- `calculateAvgDelay(delays)` → Number
- `calculateStdDeviation(delays)` → Number
- `getPauseCount(delays)` → Number
- `getMaxPauseDuration(delays)` → Number
- `getBackspaceRate(events)` → Number
- `getPasteRatio(events)` → Number

## Event Structure

Events expected to have:
```javascript
{
  type: "keydown" | "keyup" | "paste" | "delete",
  key?: string,  // e.g., "a", "Backspace"
  timestamp: number,  // milliseconds
  pasteLength?: number  // for paste events
}
```

## Design Principles

1. **Pure Functions** — No external dependencies, predictable outputs
2. **Testable** — All functions can be tested independently
3. **Composable** — Small functions combine to build larger features
4. **Efficient** — Single pass through event data where possible
5. **Documented** — Comments explain logic and use cases

const mongoose = require('mongoose');

const keystrokeSchema = new mongoose.Schema(
  {
    t: { type: Number, required: true },  // timestamp (ms since epoch)
    k: { type: String, required: true },  // key pressed
    gap: { type: Number, default: null }, // ms since last keystroke
  },
  { _id: false }
);

const sessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      default: 'Untitled document',
      trim: true,
    },
    content: {
      type: String,
      default: '',
    },
    // Keystroke telemetry
    keystrokes: [keystrokeSchema],
    totalKeystrokes: { type: Number, default: 0 },
    deletions: { type: Number, default: 0 },
    bursts: { type: Number, default: 0 },
    pauses: [Number], // array of inter-keystroke gaps in ms
    wordCount: { type: Number, default: 0 },
    score: { type: Number, default: null },
    // Computed authenticity metrics
    metrics: {
      avgPause: { type: Number, default: null },
      pauseVariance: { type: Number, default: null },
      coefficientOfVariation: { type: Number, default: null },
      deletionRatio: { type: Number, default: null },
      authenticityScore: { type: Number, default: null },
    },

    // Session lifecycle
    startedAt: { type: Date, default: Date.now },
    savedAt: { type: Date, default: null },
    duration: { type: Number, default: 0 }, // seconds
  },
  {
    timestamps: true,
  }
);

// Compute metrics before saving
sessionSchema.pre('save', function (next) {
  if (this.pauses && this.pauses.length > 0) {
    const pauses = this.pauses;
    const mean = pauses.reduce((a, b) => a + b, 0) / pauses.length;
    const variance =
      pauses.reduce((a, b) => a + (b - mean) ** 2, 0) / pauses.length;
    const cv = mean > 0 ? Math.sqrt(variance) / mean : 0;
    const delRatio =
      this.totalKeystrokes > 0 ? this.deletions / this.totalKeystrokes : 0;

    let score = 60;
    if (cv > 0.4 && cv < 2.5) score += 20;
    if (delRatio > 0.02 && delRatio < 0.25) score += 15;
    if (this.bursts > 0) score += 5;
    score = Math.min(99, Math.max(30, score));

    this.metrics = {
      avgPause: Math.round(mean),
      pauseVariance: Math.round(variance),
      coefficientOfVariation: parseFloat(cv.toFixed(3)),
      deletionRatio: parseFloat(delRatio.toFixed(3)),
      authenticityScore: score,
    };
  }
  next();
});

module.exports = mongoose.model('Session', sessionSchema);
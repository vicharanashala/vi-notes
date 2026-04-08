const mongoose = require("mongoose");

const sessionEventSchema = new mongoose.Schema(
  {
    t: { type: Number, required: true },
    type: { type: String, enum: ["keydown", "delete", "paste", "composition"], required: true },
    key: { type: String },
    length: { type: Number }
  },
  {
    _id: false
  }
);

const writingSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    text: {
      type: String,
      required: true,
      trim: true
    },
    events: {
      type: [sessionEventSchema],
      default: []
    },
    startedAt: {
      type: Number,
      required: true
    },
    endedAt: {
      type: Number,
      required: true
    },
    report: {
      authenticityScore: { type: Number, required: true },
      confidenceBand: { type: String, required: true },
      suspiciousPatterns: { type: [String], default: [] },
      evidence: {
        wordCount: { type: Number, required: true },
        sentenceCount: { type: Number, required: true },
        wordsPerMinute: { type: Number, required: true },
        pauseCount: { type: Number, required: true },
        correctionCount: { type: Number, required: true },
        pasteCount: { type: Number, required: true },
        rhythmVariance: { type: Number, required: true },
        lexicalDiversity: { type: Number, required: true },
        sentenceLengthVariance: { type: Number, required: true }
      }
    }
  },
  {
    timestamps: true
  }
);

module.exports =
  mongoose.models.WritingSession || mongoose.model("WritingSession", writingSessionSchema);

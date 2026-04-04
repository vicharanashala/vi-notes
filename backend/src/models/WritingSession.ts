import { Document, Schema, model } from "mongoose";

export interface IKeystrokeSample {
  downTs: number;
  upTs: number;
  holdMs: number;
  interKeyDelayMs: number | null;
}

export interface IPasteEvent {
  timestamp: number;
  length: number;
}

export interface IAnalysisResult {
  score: number;
  classification: "Human" | "Suspicious";
  reasons: string[];
}

export interface IWritingSession extends Document {
  userId: Schema.Types.ObjectId;
  text: string;
  keystrokes: IKeystrokeSample[];
  pasteEvents: IPasteEvent[];
  summary: {
    avgHoldMs: number;
    avgInterKeyDelayMs: number;
    charsPerMinute: number;
    totalDurationMs: number;
  };
  analysis: IAnalysisResult;
  createdAt: Date;
  updatedAt: Date;
}

const keystrokeSchema = new Schema<IKeystrokeSample>(
  {
    downTs: { type: Number, required: true },
    upTs: { type: Number, required: true },
    holdMs: { type: Number, required: true },
    interKeyDelayMs: { type: Number, default: null }
  },
  { _id: false }
);

const pasteEventSchema = new Schema<IPasteEvent>(
  {
    timestamp: { type: Number, required: true },
    length: { type: Number, required: true }
  },
  { _id: false }
);

const writingSessionSchema = new Schema<IWritingSession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    text: {
      type: String,
      required: true,
      trim: true
    },
    keystrokes: {
      type: [keystrokeSchema],
      default: []
    },
    pasteEvents: {
      type: [pasteEventSchema],
      default: []
    },
    summary: {
      avgHoldMs: { type: Number, required: true },
      avgInterKeyDelayMs: { type: Number, required: true },
      charsPerMinute: { type: Number, required: true },
      totalDurationMs: { type: Number, required: true }
    },
    analysis: {
      score: { type: Number, required: true },
      classification: { type: String, enum: ["Human", "Suspicious"], required: true },
      reasons: { type: [String], default: [] }
    }
  },
  {
    timestamps: true
  }
);

export const WritingSession = model<IWritingSession>("WritingSession", writingSessionSchema);

import mongoose, { Schema, Document } from 'mongoose';
import {
  Keystroke,
  PasteEvent,
  TextSnapshot,
  TypingStats,
} from '../../../shared/types/index';

/**
 * Session Model - Stores keystroke data and session info
 */
interface ISession extends Document {
  userId: string;
  content: string;
  keystrokes: Keystroke[];
  textSnapshots: TextSnapshot[];
  pasteEvents: PasteEvent[];
  startTime: Date;
  endTime?: Date;
  typingStats?: TypingStats;
  authenticityScore?: number;
  flags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const KeystrokeSchema = new Schema(
  {
    key: String,
    downTime: Number,
    upTime: Number,
    delay: Number,
  },
  { _id: false }
);

const PasteEventSchema = new Schema(
  {
    timestamp: Number,
    textLength: Number,
    position: Number,
  },
  { _id: false }
);

const TextSnapshotSchema = new Schema(
  {
    timestamp: Number,
    content: String,
    wordCount: Number,
  },
  { _id: false }
);

const TypingStatsSchema = new Schema(
  {
    totalKeystrokes: Number,
    averageTypingSpeed: Number,
    stdDeviation: Number,
    backspaceCount: Number,
    deleteCount: Number,
    pasteCount: Number,
    totalPauseDuration: Number,
    averagePauseDuration: Number,
    averageKeyInterval: Number,
  },
  { _id: false }
);

const SessionSchema = new Schema<ISession>(
  {
    userId: {
      type: String,
      required: true,
      ref: 'User',
    },
    content: {
      type: String,
      default: '',
    },
    keystrokes: [KeystrokeSchema],
    textSnapshots: [TextSnapshotSchema],
    pasteEvents: [PasteEventSchema],
    startTime: {
      type: Date,
      default: Date.now,
    },
    endTime: Date,
    typingStats: TypingStatsSchema,
    authenticityScore: Number,
    flags: [String],
  },
  { timestamps: true }
);

// Index for faster queries
SessionSchema.index({ userId: 1, createdAt: -1 });

export const Session = mongoose.model<ISession>('Session', SessionSchema);
export type { ISession };

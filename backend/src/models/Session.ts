import mongoose, { Document, Schema } from 'mongoose';
import type {
  KeystrokeEvent,
  PasteEvent,
  SessionMetadata,
  AnalysisResult,
  SessionStatus,
} from '../types/session.types';

export interface ISession extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  content: string;
  keystrokeEvents: KeystrokeEvent[];
  pasteEvents: PasteEvent[];
  metadata: SessionMetadata;
  analysis: AnalysisResult | null;
  status: SessionStatus;
  startedAt: Date;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const KeystrokeEventSchema = new Schema<KeystrokeEvent>(
  {
    key: { type: String, required: true },
    eventType: { type: String, enum: ['keydown', 'keyup'], required: true },
    timestamp: { type: Number, required: true },
    dwellTime: { type: Number },
    flightTime: { type: Number },
  },
  { _id: false }
);

const PasteEventSchema = new Schema<PasteEvent>(
  {
    timestamp: { type: Number, required: true },
    charCount: { type: Number, required: true },
    wordCount: { type: Number, required: true },
    position: { type: Number, required: true },
  },
  { _id: false }
);

const SessionSchema = new Schema<ISession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'Untitled Session',
      maxlength: 200,
    },
    content: {
      type: String,
      default: '',
    },
    keystrokeEvents: {
      type: [KeystrokeEventSchema],
      default: [],
    },
    pasteEvents: {
      type: [PasteEventSchema],
      default: [],
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    analysis: {
      type: Schema.Types.Mixed,
      default: null,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'COMPLETED', 'ANALYSED'],
      default: 'ACTIVE',
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient user session queries
SessionSchema.index({ userId: 1, createdAt: -1 });
SessionSchema.index({ userId: 1, status: 1 });

export const Session = mongoose.model<ISession>('Session', SessionSchema);

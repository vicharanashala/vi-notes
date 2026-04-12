import mongoose, { Document, Schema } from 'mongoose';

export interface IWritingDNA extends Document {
  userId: mongoose.Types.ObjectId;
  avgTypingSpeed: number;
  avgDwellTime: number;
  avgFlightTime: number;
  pauseProfile: number[];          // Normalized pause distribution
  errorRate: number;               // Backspace / total keystrokes
  burstProfile: number[];          // Typing burst patterns
  vocabularyFingerprint: number[]; // NLP-derived embedding
  sentenceLengthProfile: number[];
  sessionCount: number;            // Number of sessions used to build this DNA
  lastUpdated: Date;
  createdAt: Date;
  updatedAt: Date;
}

const WritingDNASchema = new Schema<IWritingDNA>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    avgTypingSpeed: { type: Number, default: 0 },
    avgDwellTime: { type: Number, default: 0 },
    avgFlightTime: { type: Number, default: 0 },
    pauseProfile: { type: [Number], default: [] },
    errorRate: { type: Number, default: 0 },
    burstProfile: { type: [Number], default: [] },
    vocabularyFingerprint: { type: [Number], default: [] },
    sentenceLengthProfile: { type: [Number], default: [] },
    sessionCount: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

export const WritingDNA = mongoose.model<IWritingDNA>('WritingDNA', WritingDNASchema);

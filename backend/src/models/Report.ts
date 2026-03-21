import mongoose, { Schema, Document } from 'mongoose';
import { AnalysisResult } from '../../../shared/types/index';

/**
 * Report Model - Stores analysis results and authenticity scores
 */
interface IReport extends Document {
  userId: string;
  sessionId: string;
  analysisResult: AnalysisResult;
  createdAt: Date;
  updatedAt: Date;
}

const MetricsSchema = new Schema(
  {
    typingConsistency: Number,
    pausePatterns: Number,
    editFrequency: Number,
    pasteUsage: Number,
  },
  { _id: false }
);

const FlagSchema = new Schema(
  {
    type: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high'],
    },
    description: String,
  },
  { _id: false }
);

const AnalysisResultSchema = new Schema(
  {
    authenticityScore: Number,
    flags: [FlagSchema],
    summary: String,
    metrics: MetricsSchema,
  },
  { _id: false }
);

const ReportSchema = new Schema<IReport>(
  {
    userId: {
      type: String,
      required: true,
      ref: 'User',
    },
    sessionId: {
      type: String,
      required: true,
      ref: 'Session',
    },
    analysisResult: {
      type: AnalysisResultSchema,
      required: true,
    },
  },
  { timestamps: true }
);

// Index for faster queries
ReportSchema.index({ userId: 1, createdAt: -1 });
ReportSchema.index({ sessionId: 1 });

export const Report = mongoose.model<IReport>('Report', ReportSchema);
export type { IReport };

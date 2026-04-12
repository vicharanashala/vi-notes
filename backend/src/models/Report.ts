import mongoose, { Document, Schema } from 'mongoose';
import type { AnalysisResult } from '../types/session.types';

export interface IReport extends Document {
  sessionId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  analysis: AnalysisResult;
  shareToken: string;
  isPublic: boolean;
  generatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema = new Schema<IReport>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    analysis: {
      type: Schema.Types.Mixed,
      required: true,
    },
    shareToken: {
      type: String,
      unique: true,
      sparse: true,
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

ReportSchema.index({ userId: 1, createdAt: -1 });
ReportSchema.index({ shareToken: 1 });

export const Report = mongoose.model<IReport>('Report', ReportSchema);

import mongoose, { Document } from 'mongoose';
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
export declare const Report: mongoose.Model<IReport, {}, {}, {}, mongoose.Document<unknown, {}, IReport> & IReport & {
    _id: mongoose.Types.ObjectId;
}, any>;
export type { IReport };
//# sourceMappingURL=Report.d.ts.map
import mongoose, { Document } from 'mongoose';
import { Keystroke, PasteEvent, TextSnapshot, TypingStats } from '../../../shared/types/index';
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
export declare const Session: mongoose.Model<ISession, {}, {}, {}, mongoose.Document<unknown, {}, ISession> & ISession & {
    _id: mongoose.Types.ObjectId;
}, any>;
export type { ISession };
//# sourceMappingURL=Session.d.ts.map
import mongoose, { Document } from 'mongoose';
/**
 * User Model - Stores user information and authentication details
 */
interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    role: 'student' | 'teacher';
    createdAt: Date;
    updatedAt: Date;
}
export declare const User: mongoose.Model<IUser, {}, {}, {}, mongoose.Document<unknown, {}, IUser> & IUser & {
    _id: mongoose.Types.ObjectId;
}, any>;
export type { IUser };
//# sourceMappingURL=User.d.ts.map
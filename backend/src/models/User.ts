import mongoose, { Schema, Document } from 'mongoose';

/**
 * User Model - Stores user information and authentication details
 */
interface IUser extends Document {
  name: string;
  email: string;
  password: string; // Hashed password
  role: 'student' | 'teacher';
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: ['student', 'teacher'],
      default: 'student',
    },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);
export type { IUser };

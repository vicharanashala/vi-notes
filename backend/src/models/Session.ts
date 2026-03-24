import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: false },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Session', sessionSchema);

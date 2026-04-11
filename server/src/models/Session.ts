import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  textContent: { type: String },
  keystrokeData: { type: Array }, // Stores the array of keystroke events
  wordCount: { type: Number },
  eventCount: { type: Number },
  created_at: { type: Date, default: Date.now }
});

export default mongoose.model('Session', sessionSchema);

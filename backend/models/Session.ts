import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: false },
  keystrokes: [{
    key: String,
    timestamp: Number,
    eventType: { type: String, enum: ['keydown', 'paste'], default: 'keydown' }
  }],
  metadata: {
    hasPasted: { type: Boolean, default: false }
  }
}, { timestamps: true });

export default mongoose.model('Session', sessionSchema);

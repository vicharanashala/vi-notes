import mongoose from 'mongoose'

const pasteEventSchema = new mongoose.Schema({
  time: String,
  charCount: Number,
  preview: String,
}, { _id: false })

const sessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, default: 'Untitled Session' },
  text: { type: String, required: true },
  keystrokeStats: {
    avgSpeed: Number,
    totalKeystrokes: Number,
    longPauses: Number,
  },
  pasteCount: { type: Number, default: 0 },
  pasteEvents: { type: [pasteEventSchema], default: [] },
  intervals: { type: [Number], default: [] },
}, { timestamps: true })

export default mongoose.model('Session', sessionSchema)
import mongoose from 'mongoose'

const MONGO_URI = process.env.MONGO_URI

if (!mongoose.connections[0].readyState) {
  await mongoose.connect(MONGO_URI)
}

const logSchema = new mongoose.Schema({
  textLength: Number,
  pastedChars: Number,
  keysPressed: Number,
  pasteEvents: Array,
  createdAt: { type: Date, default: Date.now }
})

const Log = mongoose.models.Log || mongoose.model('Log', logSchema)

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const newLog = new Log(req.body)
    await newLog.save()
    res.status(200).json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
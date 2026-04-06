import express from 'express'
import Session from '../models/Session'
import { protect, AuthRequest } from '../middleware/auth'

const router = express.Router()

router.post('/', protect, async (req: AuthRequest, res) => {
  try {
    const { title, text, keystrokeStats, pasteCount, pasteEvents, intervals } = req.body
    const session = await Session.create({
      userId: req.userId,
      title: title || 'Untitled Session',
      text,
      keystrokeStats,
      pasteCount,
      pasteEvents: pasteEvents || [],
      intervals: intervals || [],
    })
    res.status(201).json(session)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

router.get('/', protect, async (req: AuthRequest, res) => {
  try {
    const sessions = await Session.find({ userId: req.userId }).sort({ createdAt: -1 })
    res.json(sessions)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
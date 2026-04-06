import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User'
import { protect, AuthRequest } from '../middleware/auth'
import Session from '../models/Session'

const router = express.Router()

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body

    const existing = await User.findOne({ email })
    if (existing) {
      res.status(400).json({ message: 'User already exists' })
      return
    }

    const hashed = await bcrypt.hash(password, 10)
    const user = await User.create({ email, password: hashed })

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || '', { expiresIn: '7d' })

    res.status(201).json({ token, email: user.email })
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await User.findOne({ email })
    if (!user) {
      res.status(400).json({ message: 'Invalid credentials' })
      return
    }

    const match = await bcrypt.compare(password, user.password)
    if (!match) {
      res.status(400).json({ message: 'Invalid credentials' })
      return
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || '', { expiresIn: '7d' })

    res.json({ token, email: user.email })
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

// Update Password
router.put('/update-password', protect, async (req: AuthRequest, res) => {
  try {
    const { currentPassword, newPassword } = req.body
    if (!newPassword || newPassword.length < 6) {
      res.status(400).json({ message: 'New password must be at least 6 characters' }); return
    }
    const user = await User.findById(req.userId)
    if (!user) { res.status(404).json({ message: 'User not found' }); return }
    const match = await bcrypt.compare(currentPassword, user.password)
    if (!match) { res.status(400).json({ message: 'Current password is incorrect' }); return }
    user.password = await bcrypt.hash(newPassword, 10)
    await user.save()
    res.json({ message: 'Password updated' })
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

// Delete Account
router.delete('/delete-account', protect, async (req: AuthRequest, res) => {
  try {
    const { password } = req.body
    const user = await User.findById(req.userId)
    if (!user) { res.status(404).json({ message: 'User not found' }); return }
    const match = await bcrypt.compare(password, user.password)
    if (!match) { res.status(400).json({ message: 'Password is incorrect' }); return }
    await User.findByIdAndDelete(req.userId)
    await Session.deleteMany({ userId: req.userId })
    res.json({ message: 'Account deleted' })
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
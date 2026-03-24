import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import cors from 'cors'
import express from 'express'
import jwt from 'jsonwebtoken'
import {
  createUser,
  findUserByEmail,
  findUserById,
  getDraftByUserId,
  initStore,
  saveDraftByUserId,
} from './store.js'

const app = express()

const port = Number(process.env.PORT) || 4000
const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'
const jwtSecret = process.env.JWT_SECRET || 'replace-this-in-production'

app.use(
  cors({
    origin: frontendOrigin,
  }),
)
app.use(express.json())

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function buildToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
    },
    jwtSecret,
    { expiresIn: '7d' },
  )
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing authentication token' })
  }

  const token = authHeader.slice('Bearer '.length)

  try {
    const payload = jwt.verify(token, jwtSecret)
    req.userId = payload.sub
    req.userEmail = payload.email
    return next()
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}

app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required' })
  }

  const normalizedEmail = email.trim().toLowerCase()

  if (!isValidEmail(normalizedEmail)) {
    return res.status(400).json({ message: 'Enter a valid email address' })
  }

  if (password.length < 6) {
    return res
      .status(400)
      .json({ message: 'Password must be at least 6 characters' })
  }

  const existingUser = await findUserByEmail(normalizedEmail)
  if (existingUser) {
    return res.status(409).json({ message: 'An account already exists for this email' })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user = await createUser({
    id: crypto.randomUUID(),
    email: normalizedEmail,
    passwordHash,
  })

  return res.status(201).json({
    token: buildToken(user),
    user: {
      id: user.id,
      email: user.email,
    },
  })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required' })
  }

  const normalizedEmail = email.trim().toLowerCase()
  const user = await findUserByEmail(normalizedEmail)

  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash)
  if (!isMatch) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  return res.json({
    token: buildToken(user),
    user: {
      id: user.id,
      email: user.email,
    },
  })
})

app.get('/api/drafts/me', authMiddleware, async (req, res) => {
  const user = await findUserById(req.userId)
  if (!user) {
    return res.status(404).json({ message: 'User not found' })
  }

  const text = await getDraftByUserId(user.id)
  return res.json({ text })
})

app.put('/api/drafts/me', authMiddleware, async (req, res) => {
  const { text } = req.body

  if (typeof text !== 'string') {
    return res.status(400).json({ message: 'Text is required' })
  }

  const user = await findUserById(req.userId)
  if (!user) {
    return res.status(404).json({ message: 'User not found' })
  }

  await saveDraftByUserId(user.id, text)
  return res.json({ message: 'Draft saved' })
})

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

initStore()
  .then(() => {
    app.listen(port, () => {
      console.log(`Backend listening on http://localhost:${port}`)
    })
  })
  .catch((error) => {
    console.error('Failed to initialize backend store', error)
    process.exit(1)
  })

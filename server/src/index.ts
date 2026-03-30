import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import mongoose, { Document, Schema } from 'mongoose';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 5000;
const MONGODB_URI = process.env.MONGODB_URI || '';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

app.use(express.json());

app.use(
  cors({
    origin: ['http://localhost:5173'],
    credentials: true,
  })
);

// ----- Types corresponding to frontend -----

type KeystrokeEventType = 'down' | 'up';

interface KeystrokeSample {
  t: number;
  dt: number | null;
  kind: KeystrokeEventType;
  isCharKey: boolean;
}

interface PasteSample {
  t: number;
  length: number;
}

// ----- Mongoose models -----

interface UserDoc extends Document {
  email: string;
  passwordHash: string;
  name: string | null;
}

interface SessionDoc extends Document {
  user: Schema.Types.ObjectId;
  createdAt: Date;
  content: string;
  keystrokes: KeystrokeSample[];
  pastes: PasteSample[];
}

const KeystrokeSchema = new Schema<KeystrokeSample>(
  {
    t: { type: Number, required: true },
    dt: { type: Number, default: null },
    kind: { type: String, enum: ['down', 'up'], required: true },
    isCharKey: { type: Boolean, required: true },
  },
  { _id: false }
);

const PasteSchema = new Schema<PasteSample>(
  {
    t: { type: Number, required: true },
    length: { type: Number, required: true },
  },
  { _id: false }
);

const UserSchema = new Schema<UserDoc>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, default: null },
  },
  { timestamps: true }
);

const SessionSchema = new Schema<SessionDoc>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now },
    content: { type: String, default: '' },
    keystrokes: { type: [KeystrokeSchema], default: [] },
    pastes: { type: [PasteSchema], default: [] },
  },
  { timestamps: false }
);

const User = mongoose.model<UserDoc>('User', UserSchema);
const Session = mongoose.model<SessionDoc>('Session', SessionSchema);

// ----- Express typings extension -----

declare module 'express-serve-static-core' {
  interface Request {
    userId?: string;
  }
}

// ----- Auth middleware -----

interface JwtPayloadShape {
  userId: string;
}

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res
      .status(401)
      .json({ message: 'Missing or invalid authorization header' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayloadShape;
    req.userId = payload.userId;
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// ----- Auth routes -----

app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    const { email, password, name } = (req.body || {}) as {
      email?: string;
      password?: string;
      name?: string;
    };

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      return res
        .status(409)
        .json({ message: 'User with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      email: normalizedEmail,
      passwordHash,
      name: name || null,
    });

    const token = jwt.sign({ userId: user._id.toString() }, JWT_SECRET, {
      expiresIn: '7d',
    });

    return res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
      },
    });
  } catch (err) {
    console.error('Register error', err);
    return res.status(500).json({ message: 'Failed to register' });
  }
});

app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = (req.body || {}) as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user._id.toString() }, JWT_SECRET, {
      expiresIn: '7d',
    });

    return res.json({
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
      },
    });
  } catch (err) {
    console.error('Login error', err);
    return res.status(500).json({ message: 'Failed to login' });
  }
});

// ----- Session routes -----

app.get('/api/sessions', authMiddleware, async (req: Request, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const sessions = await Session.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .lean();

    const shaped = sessions.map((s) => ({
      id: s._id.toString(),
      createdAt: s.createdAt
        ? s.createdAt.toISOString()
        : new Date().toISOString(),
      content: s.content || '',
      keystrokes: s.keystrokes || [],
      pastes: s.pastes || [],
      userId: req.userId,
    }));

    return res.json(shaped);
  } catch (err) {
    console.error('List sessions error', err);
    return res.status(500).json({ message: 'Failed to load sessions' });
  }
});

app.post('/api/sessions', authMiddleware, async (req: Request, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { content, keystrokes, pastes } = (req.body || {}) as {
      content?: string;
      keystrokes?: KeystrokeSample[];
      pastes?: PasteSample[];
    };

    const session = await Session.create({
      user: new mongoose.Types.ObjectId(req.userId),
      createdAt: new Date(),
      content: content || '',
      keystrokes: Array.isArray(keystrokes) ? keystrokes : [],
      pastes: Array.isArray(pastes) ? pastes : [],
    });

    return res.status(201).json({
      id: session._id.toString(),
      createdAt: session.createdAt.toISOString(),
      content: session.content || '',
      keystrokes: session.keystrokes || [],
      pastes: session.pastes || [],
      userId: req.userId,
    });
  } catch (err) {
    console.error('Create session error', err);
    return res.status(500).json({ message: 'Failed to save session' });
  }
});

app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// ----- Start -----

const start = async () => {
  try {
    if (!MONGODB_URI) {
      console.error('MONGODB_URI is not set in environment');
    }

    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 30000,
    });

    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`API server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
};

start();

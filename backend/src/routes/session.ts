import express, { Request, Response } from 'express';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_vinotes';

export const sessions: any[] = []; // In-memory session store

router.post('/save', async (req: Request, res: Response): Promise<any> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: 'No token provided' });
    
    const token = authHeader.split(' ')[1];
    
    let userId;
    try {
      const decoded: any = jwt.verify(token, JWT_SECRET);
      userId = decoded.userId;
    } catch (err) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    const { content } = req.body;
    
    const newSession = {
      _id: Math.random().toString(36).substring(2, 9),
      userId,
      content,
      createdAt: new Date()
    };

    sessions.push(newSession);
    res.status(200).json({ message: 'Session saved successfully', session: newSession });
  } catch (error) {
    console.error('Session save error:', error);
    res.status(500).json({ message: 'Error saving session' });
  }
});

export default router;

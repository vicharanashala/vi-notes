import { Router } from 'express';
import jwt from 'jsonwebtoken';
import Note from '../models/Note';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_for_dev';

const verifyToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'No token provided' });

  const token = authHeader.split(' ')[1];
  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.userId = decoded.userId;
    next();
  });
};

router.post('/save', verifyToken, async (req: any, res: any) => {
  try {
    const { content } = req.body;
    let note = await Note.findOne({ userId: req.userId });
    
    if (note) {
      note.content = content;
      await note.save();
    } else {
      note = new Note({ userId: req.userId, content });
      await note.save();
    }
    
    res.json({ message: 'Session saved successfully', note });
  } catch (error) {
    res.status(500).json({ message: 'Error saving session' });
  }
});

router.get('/session', verifyToken, async (req: any, res: any) => {
  try {
    const note = await Note.findOne({ userId: req.userId });
    res.json({ content: note ? note.content : '' });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching session' });
  }
});

export default router;

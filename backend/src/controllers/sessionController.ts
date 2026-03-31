import { Response } from 'express';
import { Session } from '../models/Session';
import { AuthRequest } from '../middleware/authMiddleware';

export const saveSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { content } = req.body;
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Determine if we should update the latest session or create a new one. 
    // The requirement says "POST /api/session/save: userId, text content, timestamp". 
    // This allows creating new session entries on every save or just overwriting. Let's create a new Session record for simplicity.
    const session = new Session({
      userId,
      content,
      createdAt: new Date()
    });

    await session.save();

    res.status(201).json({ message: 'Session saved successfully', session });
  } catch (error) {
    console.error('Session save error:', error);
    res.status(500).json({ error: 'Server error saving session' });
  }
};

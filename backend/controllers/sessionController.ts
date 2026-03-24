import { Request, Response } from 'express';
import Session from '../models/Session';

export const saveSession = async (req: Request, res: Response): Promise<void> => {
  try {
    const { content, keystrokes, metadata } = req.body;
    // @ts-ignore
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const session = new Session({
      userId,
      content,
      keystrokes,
      metadata
    });

    await session.save();
    res.status(201).json({ message: 'Session saved successfully', sessionId: session._id });
  } catch (error) {
    console.error('Session Save Error:', error);
    res.status(500).json({ message: 'Server error saving session: ' + (error as Error).message });
  }
};

import type { Request, Response } from 'express';
import Session from '../models/Session.js';

export const startSession = async (req: Request, res: Response) => {
    try {
        const { userId } = req.body;
        if (!userId) {
            return res.status(400).json({ error: 'userId is required' });
        }
        const newSession = new Session({
            userId,
            startTime: new Date(),
            keystrokeBuffer: [],
        });
        await newSession.save();
        res.status(201).json({ message: 'Session started', sessionId: newSession._id });
    } catch (error) {
        res.status(500).json({ error: 'Failed to start session' });
    }
};

export const updateSessionData = async (req: Request, res: Response) => {
    try {
        const { sessionId, keystrokes, isPasted } = req.body;

        if (!sessionId || !keystrokes) {
            return res.status(400).json({ error: 'Missing sessionId or keystrokes' });
        }

        const updatedSession = await Session.findByIdAndUpdate(
            sessionId,
            {
                $push: { keystrokeBuffer: { $each: keystrokes } },
                $set: { isPasted: isPasted } // Update if a paste was detected
            },
            { new: true }
        );

        if (!updatedSession) {
            return res.status(404).json({ error: 'Session not found' });
        }

        res.status(200).json({ message: 'Data synced successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update session data' });
    }
};
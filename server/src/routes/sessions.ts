import express from 'express';
import Session from '../models/Session';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Save Session
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  const { textContent, keystrokeData, wordCount, eventCount } = req.body;
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const session = new Session({
      userId,
      textContent,
      keystrokeData,
      wordCount,
      eventCount
    });

    await session.save();

    res.status(201).json({ 
      message: 'Session saved successfully',
      sessionId: session._id 
    });
  } catch (error) {
    res.status(500).json({ message: 'Error saving session' });
  }
});

// Get Sessions for User
router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const sessions = await Session.find({ userId }).sort({ created_at: -1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching sessions' });
  }
});
// Delete Session
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: 'Unauthorized' });
  const sessionId = req.params.id;

  try {
    const session = await Session.findOneAndDelete({ _id: sessionId, userId });
    if (!session) {
      return res.status(404).json({ message: 'Session not found or unauthorized' });
    }
    res.json({ message: 'Session deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting session' });
  }
});

export default router;

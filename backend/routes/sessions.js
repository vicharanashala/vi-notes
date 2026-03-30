const express = require('express');
const Session = require('../models/Session');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.post('/save', authMiddleware, async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const session = new Session({
      userId: req.userId,
      title,
      content
    });

    await session.save();

    res.status(201).json({
      message: 'Session saved successfully!',
      session
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to save session' });
  }
});

router.get('/user/:userId', authMiddleware, async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.params.userId })
      .sort({ createdAt: -1 });

    res.json(sessions);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch sessions' });
  }
});

router.delete('/:sessionId', authMiddleware, async (req, res) => {
  try {
    const session = await Session.findById(req.params.sessionId);

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (session.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not allowed' });
    }

    await Session.deleteOne({ _id: req.params.sessionId });
    res.json({ message: 'Session deleted!' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to delete session' });
  }
});

module.exports = router;
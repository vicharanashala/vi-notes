const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Session = require('../models/Session');

router.post('/', auth, async (req, res) => {
  try {
    const { content, metadata } = req.body;
    
    const newSession = new Session({
      userId: req.user.id,
      content,
      metadata
    });

    const session = await newSession.save();
    res.json(session);
  } catch (err) {
    console.error('Save Session Error:', err.message);
    res.status(500).send('Server Error');
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(sessions);
  } catch (err) {
    console.error('Get Sessions Error:', err.message);
    res.status(500).send('Server Error');
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.id);

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check user
    if (session.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    res.json(session);
  } catch (err) {
    console.error('Get Session Error:', err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;

const express = require('express');
const jwt = require('jsonwebtoken');
const Session = require('../models/Session');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_for_development_only';

// Middleware to authenticate user
const authenticate = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

router.post('/', authenticate, async (req, res) => {
  try {
    const { content, pasteEvents } = req.body;
    const session = new Session({
      user: req.userId,
      content,
      pasteEvents: pasteEvents || []
    });
    
    await session.save();
    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/', authenticate, async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

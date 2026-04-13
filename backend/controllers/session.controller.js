const Session = require('../models/Session');

// POST /api/sessions
const saveSession = async (req, res, next) => {
  try {
    const {
      sessionId,
      title,
      content,
      keystrokes,
      totalKeystrokes,
      deletions,
      bursts,
      pauses,
      wordCount,
      startedAt,
      duration,
      score,
    } = req.body;

    if (!sessionId) {
      return res.status(400).json({ message: 'sessionId is required.' });
    }

    // Upsert: update if session exists, otherwise create
    const session = await Session.findOneAndUpdate(
      { sessionId, user: req.user._id },
      {
        user: req.user._id,
        sessionId,
        title: title || 'Untitled document',
        content,
        keystrokes: keystrokes || [],
        totalKeystrokes: totalKeystrokes || 0,
        deletions: deletions || 0,
        bursts: bursts || 0,
        pauses: pauses || [],
        wordCount: wordCount || 0,
        startedAt: startedAt ? new Date(startedAt) : new Date(),
        savedAt: new Date(),
        duration: duration || 0,
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({ session });
  } catch (err) {
    next(err);
  }
};

// GET /api/sessions
const getSessions = async (req, res, next) => {
  try {
    const sessions = await Session.find({ user: req.user._id })
      .select('-keystrokes -pauses -content') // Exclude heavy fields from list
      .sort({ savedAt: -1 })
      .limit(50);

    res.json({ sessions });
  } catch (err) {
    next(err);
  }
};

// GET /api/sessions/:id
const getSession = async (req, res, next) => {
  try {
    const session = await Session.findOne({
      sessionId: req.params.id,
      user: req.user._id,
    });

    if (!session) {
      return res.status(404).json({ message: 'Session not found.' });
    }

    res.json({ session });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/sessions/:id
const deleteSession = async (req, res, next) => {
  try {
    const session = await Session.findOneAndDelete({
      sessionId: req.params.id,
      user: req.user._id,
    });

    if (!session) {
      return res.status(404).json({ message: 'Session not found.' });
    }

    res.json({ message: 'Session deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { saveSession, getSessions, getSession, deleteSession };
const WritingSession = require('../models/WritingSession');

const createSession = async (req, res) => {
  try {
    const session = await WritingSession.create({
      user: req.user,
      title: req.body.title || 'Untitled Session',
      content: req.body.content || ''
    });

    res.status(201).json({
      message: 'Writing session created',
      session
    });
  } catch (error) {   
    console.error('Create session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getUserSessions = async (req, res) => {
  try {
    const sessions = await WritingSession.find({ user: req.user })
      .sort({ updatedAt: -1 });

    res.json({ sessions });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getSession = async (req, res) => {
  try {
    const session = await WritingSession.findOne({
      _id: req.params.id,
      user: req.user
    });

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    res.json({ session });
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateSession = async (req, res) => {
  try {
    const { title, content } = req.body;

    const session = await WritingSession.findOneAndUpdate(
      { _id: req.params.id, user: req.user },
      {
        title,
        content,
        updatedAt: Date.now()
      },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    res.json({
      message: 'Session updated',
      session
    });
  } catch (error) {
    console.error('Update session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteSession = async (req, res) => {
  try {
    const session = await WritingSession.findOneAndDelete({
      _id: req.params.id,
      user: req.user
    });

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    res.json({ message: 'Session deleted' });
  } catch (error) {
    console.error('Delete session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createSession,
  getUserSessions,
  getSession,
  updateSession,
  deleteSession
};
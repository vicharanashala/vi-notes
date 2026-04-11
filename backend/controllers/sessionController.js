import Session from '../models/Session.js'

// @desc    Create a new session
// @route   POST /api/sessions
// @access  Private
export const createSession = async (req, res) => {
  try {
    const { content = '' } = req.body

    const session = await Session.create({
      userId: req.userId,
      content
    })

    res.status(201).json(session)
  } catch (error) {
    console.error('Create session error:', error)
    res.status(500).json({ message: error.message || 'Server error' })
  }
}

// @desc    Get all sessions for current user
// @route   GET /api/sessions
// @access  Private
export const getSessions = async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select('-pasteEvents')

    res.status(200).json(sessions)
  } catch (error) {
    console.error('Get sessions error:', error)
    res.status(500).json({ message: error.message || 'Server error' })
  }
}

// @desc    Get a specific session
// @route   GET /api/sessions/:id
// @access  Private
export const getSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)

    if (!session) {
      return res.status(404).json({ message: 'Session not found' })
    }

    // Verify ownership
    if (session.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to access this session' })
    }

    res.status(200).json(session)
  } catch (error) {
    console.error('Get session error:', error)
    res.status(500).json({ message: error.message || 'Server error' })
  }
}

// @desc    Update session content
// @route   PUT /api/sessions/:id
// @access  Private
export const updateSession = async (req, res) => {
  try {
    const { content } = req.body

    let session = await Session.findById(req.params.id)

    if (!session) {
      return res.status(404).json({ message: 'Session not found' })
    }

    // Verify ownership
    if (session.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this session' })
    }

    session.content = content
    await session.save()

    res.status(200).json(session)
  } catch (error) {
    console.error('Update session error:', error)
    res.status(500).json({ message: error.message || 'Server error' })
  }
}

// @desc    Delete a session
// @route   DELETE /api/sessions/:id
// @access  Private
export const deleteSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)

    if (!session) {
      return res.status(404).json({ message: 'Session not found' })
    }

    // Verify ownership
    if (session.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this session' })
    }

    await Session.findByIdAndDelete(req.params.id)

    res.status(200).json({ message: 'Session deleted successfully' })
  } catch (error) {
    console.error('Delete session error:', error)
    res.status(500).json({ message: error.message || 'Server error' })
  }
}

// @desc    Record a paste event
// @route   POST /api/sessions/:id/paste-events
// @access  Private
export const recordPasteEvent = async (req, res) => {
  try {
    const { timestamp, characterCount, position = 0 } = req.body

    // Validate input
    if (characterCount === undefined || characterCount === null) {
      return res.status(400).json({ message: 'Character count is required' })
    }

    const session = await Session.findById(req.params.id)

    if (!session) {
      return res.status(404).json({ message: 'Session not found' })
    }

    // Verify ownership
    if (session.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this session' })
    }

    // Add paste event (ONLY metadata, never the actual pasted text)
    const pasteEvent = {
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      characterCount,
      position
    }

    session.pasteEvents.push(pasteEvent)
    await session.save()

    res.status(201).json({
      message: 'Paste event recorded',
      eventId: session.pasteEvents[session.pasteEvents.length - 1]._id,
      event: pasteEvent
    })
  } catch (error) {
    console.error('Record paste event error:', error)
    res.status(500).json({ message: error.message || 'Server error' })
  }
}

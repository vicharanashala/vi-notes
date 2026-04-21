const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const User = require('./models/User');
const WritingSession = require('./models/WritingSession');
const WritingProfile = require('./models/WritingProfile');

const app = express();

app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.log('MongoDB error:', err));

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

app.get('/', (req, res) => {
  res.send('Server is running');
});

app.post('/auth/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({ message: 'Email is required' });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    res.json({
      message: 'Signup successful',
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({ message: 'Email is required' });
    }

    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/auth/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/analyze', authMiddleware, async (req, res) => {
  try {
    const {
      text,
      totalTimeSeconds,
      pauseCount = 0,
      backspaceCount = 0,
      pasteCount = 0,
    } = req.body;

    const userId = req.user.id;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Text is required' });
    }

    const words = text.trim().split(/\s+/);
    const sentences = text
      .split(/[.!?]+/)
      .filter((sentence) => sentence.trim().length > 0);

    const wordCount = words.length;
    const sentenceCount = sentences.length;
    const avgSentenceLength = sentenceCount ? wordCount / sentenceCount : wordCount;
    const vocabDiversity = wordCount
      ? new Set(words.map((word) => word.toLowerCase())).size / wordCount
      : 0;
    const typingSpeed = totalTimeSeconds > 0 ? wordCount / totalTimeSeconds : 0;

    const flags = [];

    // -----------------------------
    // 1. AUTHENTICITY SCORE
    // -----------------------------
    let authenticityScore = 100;

    if (typingSpeed >= 0.5 && typingSpeed <= 3) {
      authenticityScore += 5;
    } else if (typingSpeed > 3 && typingSpeed <= 5) {
      authenticityScore -= 15;
      flags.push('Typing speed is unusually high');
    } else if (typingSpeed > 5) {
      authenticityScore -= 35;
      flags.push('Typing speed is extremely high');
    }

    if (pauseCount >= 1 && pauseCount <= 10) {
      authenticityScore += 5;
    } else if (pauseCount === 0) {
      authenticityScore -= 20;
      flags.push('No natural pauses detected');
    } else if (pauseCount > 20) {
      authenticityScore -= 10;
      flags.push('Too many pauses detected');
    }

    if (backspaceCount >= 1 && backspaceCount <= 15) {
      authenticityScore += 5;
    } else if (backspaceCount === 0) {
      authenticityScore -= 15;
      flags.push('No corrections detected');
    } else if (backspaceCount > 25) {
      authenticityScore -= 10;
      flags.push('Too many corrections detected');
    }

    if (avgSentenceLength >= 8 && avgSentenceLength <= 25) {
      authenticityScore += 5;
    } else if (avgSentenceLength > 30) {
      authenticityScore -= 15;
      flags.push('Average sentence length is unusually high');
    }

    if (vocabDiversity >= 0.35 && vocabDiversity <= 0.8) {
      authenticityScore += 5;
    } else if (vocabDiversity < 0.2) {
      authenticityScore -= 10;
      flags.push('Vocabulary diversity is too low');
    } else if (vocabDiversity > 0.9) {
      authenticityScore -= 5;
      flags.push('Vocabulary diversity is unusually high');
    }

    if (pasteCount > 0) {
      authenticityScore -= 35;
      flags.push('Paste action detected');
    }

    if (pasteCount > 0 && wordCount > 150) {
      authenticityScore -= 25;
      flags.push('Large amount of content appears pasted');
    }

    if (typingSpeed > 8) {
      authenticityScore -= 25;
      flags.push('Typing speed is far beyond natural writing speed');
    }

    if (wordCount > 300 && totalTimeSeconds < 20) {
      authenticityScore -= 30;
      flags.push('Large content entered in unrealistically short time');
    }

    if (pauseCount === 0 && backspaceCount === 0 && wordCount > 100) {
      authenticityScore -= 20;
      flags.push('No natural pause or correction pattern for long content');
    }

    if (wordCount > 1000 && typingSpeed > 5 && pauseCount <= 1) {
      authenticityScore -= 30;
      flags.push('Large text entered too quickly with almost no pauses');
    }

    if (authenticityScore < 0) authenticityScore = 0;
    if (authenticityScore > 100) authenticityScore = 100;

    // -----------------------------
    // 2. BASIC SESSION STATUS
    // -----------------------------
    let status = 'Moderate Match';
    if (authenticityScore >= 75) status = 'Strong Match';
    else if (authenticityScore < 50) status = 'Weak / Suspicious';

    // Save session first
    const currentSession = await WritingSession.create({
      userId,
      text,
      wordCount,
      sentenceCount,
      avgSentenceLength: Number(avgSentenceLength.toFixed(2)),
      vocabDiversity: Number(vocabDiversity.toFixed(2)),
      typingSpeed: Number(typingSpeed.toFixed(2)),
      pauseCount,
      backspaceCount,
      pasteCount,
      dnaScore: Number(authenticityScore.toFixed(2)),
      status,
      flags,
    });

    // -----------------------------
    // 3. PROFILE SIMILARITY SCORE
    // -----------------------------
    const previousSessions = await WritingSession.find({
      userId,
      _id: { $ne: currentSession._id },
    });

    let similarityScore = null;

    if (previousSessions.length >= 2) {
      const avgTyping =
        previousSessions.reduce((sum, s) => sum + s.typingSpeed, 0) / previousSessions.length;

      const avgPause =
        previousSessions.reduce((sum, s) => sum + s.pauseCount, 0) / previousSessions.length;

      const avgBackspace =
        previousSessions.reduce((sum, s) => sum + s.backspaceCount, 0) / previousSessions.length;

      const avgSentence =
        previousSessions.reduce((sum, s) => sum + s.avgSentenceLength, 0) / previousSessions.length;

      const avgVocab =
        previousSessions.reduce((sum, s) => sum + s.vocabDiversity, 0) / previousSessions.length;

      similarityScore = 100;

      if (Math.abs(currentSession.typingSpeed - avgTyping) > 1) similarityScore -= 20;
      if (Math.abs(currentSession.pauseCount - avgPause) > 3) similarityScore -= 20;
      if (Math.abs(currentSession.backspaceCount - avgBackspace) > 5) similarityScore -= 20;
      if (Math.abs(currentSession.avgSentenceLength - avgSentence) > 8) similarityScore -= 20;
      if (Math.abs(currentSession.vocabDiversity - avgVocab) > 0.2) similarityScore -= 20;

      if (currentSession.pasteCount > 0) similarityScore -= 20;

      if (similarityScore < 0) similarityScore = 0;
    }

    // -----------------------------
    // 4. PROFILE BUILDING
    // -----------------------------
    const allSessions = await WritingSession.find({ userId });

    let profile = null;

    if (allSessions.length >= 3) {
      const avgTypingSpeed =
        allSessions.reduce((sum, s) => sum + s.typingSpeed, 0) / allSessions.length;

      const avgPauseCount =
        allSessions.reduce((sum, s) => sum + s.pauseCount, 0) / allSessions.length;

      const avgBackspaceCount =
        allSessions.reduce((sum, s) => sum + s.backspaceCount, 0) / allSessions.length;

      const avgSentenceLength =
        allSessions.reduce((sum, s) => sum + s.avgSentenceLength, 0) / allSessions.length;

      const avgVocabDiversity =
        allSessions.reduce((sum, s) => sum + s.vocabDiversity, 0) / allSessions.length;

      profile = await WritingProfile.findOneAndUpdate(
        { userId },
        {
          userId,
          avgTypingSpeed: Number(avgTypingSpeed.toFixed(2)),
          avgPauseCount: Number(avgPauseCount.toFixed(2)),
          avgBackspaceCount: Number(avgBackspaceCount.toFixed(2)),
          avgSentenceLength: Number(avgSentenceLength.toFixed(2)),
          avgVocabDiversity: Number(avgVocabDiversity.toFixed(2)),
          sessionCountUsed: allSessions.length,
          updatedAt: new Date(),
        },
        { new: true, upsert: true }
      );
    }

    // -----------------------------
    // 5. RISK LEVEL
    // -----------------------------
    let riskLevel = 'Low';

    if (
      pasteCount > 0 ||
      authenticityScore < 50 ||
      (typeof similarityScore === 'number' && similarityScore < 50)
    ) {
      riskLevel = 'High';
    } else if (
      authenticityScore < 70 ||
      (typeof similarityScore === 'number' && similarityScore < 70)
    ) {
      riskLevel = 'Medium';
    }

    // -----------------------------
    // 6. FINAL DECISION
    // -----------------------------
    let finalDecision = 'Moderate Match';

    if (authenticityScore < 40) {
      finalDecision = 'Suspicious Session';
    } else if (pasteCount > 0 && wordCount > 150) {
      finalDecision = 'Suspicious Paste Session';
    } else if (typeof similarityScore === 'number' && similarityScore < 50) {
      finalDecision = 'Profile Mismatch';
    } else if (
      authenticityScore >= 75 &&
      (similarityScore === null || similarityScore >= 75) &&
      pasteCount === 0
    ) {
      finalDecision = 'Strong Match';
    } else {
      finalDecision = 'Moderate Match';
    }

    res.json({
      message: 'Writing DNA Analysis Complete',
      metrics: currentSession,
      authenticityScore: Number(authenticityScore.toFixed(2)),
      similarityScore,
      riskLevel,
      finalDecision,
      profile,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/sessions/me', authMiddleware, async (req, res) => {
  try {
    const sessions = await WritingSession.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(sessions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/profile/me', authMiddleware, async (req, res) => {
  try {
    const profile = await WritingProfile.findOne({ userId: req.user.id });
    res.json(profile);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
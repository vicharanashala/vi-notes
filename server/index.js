const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Helper function to calculate typing speed, pauses, and paste detection
const analyzeKeystrokes = (keystrokes, text) => {
  const totalTime = keystrokes.reduce((acc, curr, index) => {
    if (index === 0) return acc;
    return acc + (curr.timestamp - keystrokes[index - 1].timestamp);
  }, 0);

  const typingSpeed = text.length / (totalTime / 60000); // characters per minute
  const pauses = keystrokes.filter((_, index) => {
    if (index === 0) return false;
    return keystrokes[index].timestamp - keystrokes[index - 1].timestamp > 2000; // 2 seconds pause
  }).length;

  const pasteDetected = keystrokes.some((k) => k.event === 'paste');

  const score = Math.max(0, 100 - pauses * 10 - (pasteDetected ? 30 : 0));

  return {
    score,
    typingSpeed: Math.round(typingSpeed),
    pauses,
    isSuspicious: pasteDetected || score < 50,
  };
};

const calculateAuthenticityScore = (keystrokes, typingSpeed, pauses, pasteDetected) => {
  let score = 100;

  if (pasteDetected) score -= 30;
  if (pauses === 0) score -= 20;

  const speeds = keystrokes.map((_, index) => {
    if (index === 0) return null;
    return keystrokes[index].timestamp - keystrokes[index - 1].timestamp;
  }).filter(Boolean);

  const isConstantSpeed = speeds.every((time, _, arr) => Math.abs(time - arr[0]) < 50); // 50ms tolerance
  if (isConstantSpeed) score -= 10;

  return Math.max(0, score);
};

// POST /analyze endpoint
app.post('/analyze', (req, res) => {
  const { keystrokes, text } = req.body;

  if (!keystrokes || !text) {
    return res.status(400).json({ error: 'Invalid input' });
  }

  const analysis = analyzeKeystrokes(keystrokes, text);
  res.json(analysis);
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const mongoose = require('mongoose');

const WritingSessionSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  text: {
    type: String,
    required: true,
  },
  wordCount: Number,
  sentenceCount: Number,
  avgSentenceLength: Number,
  vocabDiversity: Number,
  typingSpeed: Number,
  pauseCount: Number,
  backspaceCount: Number,
  pasteCount: {
    type: Number,
    default: 0,
  },
  dnaScore: Number,
  status: String,
  flags: [String],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('WritingSession', WritingSessionSchema);
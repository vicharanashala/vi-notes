const mongoose = require('mongoose');

const WritingProfileSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true,
  },
  avgTypingSpeed: Number,
  avgPauseCount: Number,
  avgBackspaceCount: Number,
  avgSentenceLength: Number,
  avgVocabDiversity: Number,
  sessionCountUsed: Number,
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('WritingProfile', WritingProfileSchema);
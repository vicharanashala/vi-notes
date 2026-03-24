const mongoose = require('mongoose');

const keystrokeSchema = new mongoose.Schema({
  timestamp: Number,
  type: String,
  delay: Number
}, { _id: false });

const sessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  metadata: {
    startTime: Date,
    endTime: Date,
    wordCount: Number,
    keystrokes: [keystrokeSchema]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Session', sessionSchema);

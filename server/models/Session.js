const mongoose = require('mongoose');

const pasteEventSchema = new mongoose.Schema({
  timestamp: { type: Number, required: true },
  pastedLength: { type: Number, required: true }
});

const sessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  pasteEvents: [pasteEventSchema]
}, { timestamps: true });

module.exports = mongoose.model('Session', sessionSchema);

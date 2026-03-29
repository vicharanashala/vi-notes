const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
  userId: String,
  title: String, // ✅ NEW
  content: String,
  pasteCount: Number,
  pauseCount: Number,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Session", sessionSchema);
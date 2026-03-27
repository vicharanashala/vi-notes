const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
  speed: Number,
  pauses: Number,
  pasted: Boolean,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Report", reportSchema);
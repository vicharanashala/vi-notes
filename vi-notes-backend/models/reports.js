const mongoose = require('mongoose');
const crypto = require('crypto');

const reportSchema = new mongoose.Schema({
    sessionID: { 
        type: String, 
        default: () => crypto.randomUUID(),
        unique: true,

        index: true
    },
    name: { 
        type: String, 
        required: true 
    },
    date: {
        type: Date, 
        default: Date.now
    },
    content: {
        type:String,
        required: true
    },
    overallScore: Number,
    pasteToTypeRatio: Number,
    revisionBackspaceIndex: Number,
    interKeystrokeTiming: Number,
    pauseAnalysis: Number,
    totalActiveTime: Number,
    documentLength: Number,
    perplexityScore: Number,
    burstinessScore: Number
});

module.exports = mongoose.model('Report', reportSchema);

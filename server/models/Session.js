const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
    userId: String,
    content: String,
    awayEvents: [{
        startTime: Date,
        duration: Number
    }]
});

module.exports = mongoose.model('Session', sessionSchema);
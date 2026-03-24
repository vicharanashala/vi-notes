// User.js - defines what a user looks like in our database

const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true  // no two users can have the same email
    },
    password: {
        type: String,
        required: true
    }
}, { timestamps: true })  // adds createdAt and updatedAt automatically

module.exports = mongoose.model('User', userSchema)
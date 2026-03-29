const mongoose = require('mongoose')

// this defines what a user looks like in our database
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true  // no two users with same email
  },
  password: {
    type: String,
    required: true
  }
}, { timestamps: true })  // adds createdAt and updatedAt automatically

module.exports = mongoose.model('User', userSchema)
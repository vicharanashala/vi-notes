const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const dotenv = require('dotenv')

dotenv.config()  // loads .env file

const authRoutes = require('./routes/auth')

const app = express()

// middleware
app.use(cors())
app.use(express.json())  // lets us read JSON from requests

// routes
app.use('/api/auth', authRoutes)

// test route
app.get('/', (req, res) => {
  res.send('Server is running!')
})

// connect to MongoDB then start server
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB')
    app.listen(5000, () => console.log('Server running on port 5000'))
  })
  .catch((err) => {
    console.log('MongoDB connection error:', err)
  })
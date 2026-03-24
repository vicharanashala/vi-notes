// index.js - main entry point for our backend server

const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()

const authRoutes = require('./routes/auth')
const app = express()

// middleware - lets us read JSON from requests
app.use(express.json())

// allows our React frontend to talk to this server
app.use(cors())

// test route - just to confirm server is working
app.get('/', (req, res) => {
    res.send('Vi-Notes backend is running!')
})

app.use('/api/auth', authRoutes)

// connect to MongoDB then start the server
const PORT = process.env.PORT || 5000
const MONGO_URI = process.env.MONGO_URI

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB')
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`)
        })
    })
    .catch((err) => {
        console.log('MongoDB connection error:', err)
    })
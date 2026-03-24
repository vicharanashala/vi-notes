// auth.js - handles register and login routes

const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

// REGISTER - POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body

        // check if user already exists
        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' })
        }

        // hash the password before saving
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        // create and save the new user
        const newUser = new User({
            email,
            password: hashedPassword
        })
        await newUser.save()

        res.status(201).json({ message: 'User registered successfully' })

    } catch (err) {
        console.log('Register error:', err)
        res.status(500).json({ message: 'Server error' })
    }
})

// LOGIN - POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body

        // check if user exists
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' })
        }

        // compare entered password with hashed password
        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' })
        }

        // create a token so user stays logged in
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        )

        res.json({ token, message: 'Login successful' })

    } catch (err) {
        console.log('Login error:', err)
        res.status(500).json({ message: 'Server error' })
    }
})

module.exports = router
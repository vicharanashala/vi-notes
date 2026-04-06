const express = require('express');
const router = express.Router();
const Session = require('../models/Session');

router.post('/log-session', async (req, res) => {
    try {
        const { userId, content, awayEvents } = req.body;
        const newSession = new Session({ userId, content, awayEvents });
        await newSession.save();
        res.status(200).json({ 
            status: "Success", 
            captured_events: awayEvents.length 
        });
    } catch (err) {
        res.status(500).json({ status: "Error" });
    }
});

module.exports = router;
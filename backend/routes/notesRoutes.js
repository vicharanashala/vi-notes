const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');

// protected notes route
router.get('/', authMiddleware , (req,res) => {
    res.json("This is protected notes data");
});

module.exports = router ;
const express = require('express');
const router = express.Router();
const controller = require('./controller');


// =========================
// 🔐 AUTH ROUTES
// =========================

router.post('/register', controller.register);
router.post('/login', controller.login);


// =========================
// 🧠 SESSION ROUTES (NO AUTH)
// =========================

router.post('/sessions', controller.saveSession);
router.get('/sessions', controller.getSessions);
router.get('/sessions/:sessionId', controller.getSession);
router.delete('/sessions/:sessionId', controller.deleteSession);


module.exports = router;
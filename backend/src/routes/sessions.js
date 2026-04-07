const express = require('express');
const {
  createSession,
  getUserSessions,
  getSession,
  updateSession,
  deleteSession
} = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All session routes require authentication
router.use(protect);
router.post('/', createSession);
router.get('/', getUserSessions);
router.get('/:id', getSession);
router.put('/:id', updateSession);
router.delete('/:id', deleteSession);

module.exports = router;
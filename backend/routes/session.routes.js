const express = require('express');
const {
  saveSession,
  getSessions,
  getSession,
  deleteSession,
} = require('../controllers/session.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

// All session routes require authentication
router.use(protect);

router.post('/', saveSession);
router.get('/', getSessions);
router.get('/:id', getSession);
router.delete('/:id', deleteSession);

module.exports = router;
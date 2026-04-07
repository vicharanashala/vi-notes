const express = require('express');
const { register, login, googleLogin, getProfile } = require('../controllers/authController');
const { registerValidation, loginValidation } = require('../middleware/validation');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public routes
// route name , first stop, final stop
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.post('/google', googleLogin);

// Protected routes
router.get('/profile', protect, getProfile);

module.exports = router;
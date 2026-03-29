const express= require('express');
const router= express.Router();

// import controllers
const { signup , login , googleLogin } = require('../controllers/authController');

// routes
router.post('/signup', signup );
router.post('/login', login );
router.post('/google', googleLogin );
 
module.exports = router ;
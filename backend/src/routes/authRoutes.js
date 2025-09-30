// backend/src/routes/authRoutes.js
const express = require('express');
const { registerUser, loginUser } = require('../controllers/authController');
const router = express.Router();

router.post('/register', registerUser); // This will handle your initial sign-in logic
router.post('/login', loginUser);       // For future email/password login

module.exports = router;
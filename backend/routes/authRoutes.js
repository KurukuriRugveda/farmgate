const express = require('express');
const router = express.Router();
const { registerUser, authUser, getUserProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Route for User Registration
router.post('/register', registerUser);

// Route for User Login
router.post('/login', authUser);

// Route for User Profile (Protected by middleware)
router.get('/profile', protect, getUserProfile);

module.exports = router;

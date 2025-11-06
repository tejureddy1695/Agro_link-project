const express = require('express');
const router = express.Router();
const { register, login, getMe, updateProfile } = require('../controllers/authController');
const { protect, verifyToken } = require('../middleware/auth');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.route('/me')
  .get(protect, getMe)
  .put(protect, updateProfile);

// Token verification endpoint
router.get('/verify-token', verifyToken);

// Simple health check endpoint
router.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// Export the router
module.exports = router;

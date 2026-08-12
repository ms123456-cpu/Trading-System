const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const verifyToken = require('../middleware/authMiddleware');

// Public Routes
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh', authController.refreshToken);
router.post('/logout', authController.logout);

//Protected Route
router.get('/profile', verifyToken, (req, res) => {
    res.json({
        message: 'Wewlcome to your profile!',
        userId: req.user.id
    });
});

module.exports = router;
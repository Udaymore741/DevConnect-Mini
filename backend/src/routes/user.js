const { Router } = require('express');
const authMiddleware = require('../middleware/auth');
const { getProfile } = require('../controllers/userController');

const router = Router();

// GET /api/user/profile — protected; returns name, email, createdAt
router.get('/profile', authMiddleware, getProfile);

module.exports = router;

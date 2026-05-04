const User = require('../models/User');

/**
 * GET /api/user/profile
 * Returns the authenticated user's name, email, and createdAt.
 * Password is excluded via .select() — never returned in responses.
 * Validates: Requirements 4.1
 */
async function getProfile(req, res) {
  const user = await User.findById(req.user.userId).select('name email createdAt');

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  return res.status(200).json({
    success: true,
    data: { name: user.name, email: user.email, createdAt: user.createdAt },
  });
}

module.exports = { getProfile };

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Signs a JWT for the given userId.
 * @param {string} userId
 * @returns {string} signed JWT
 */
function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

/**
 * POST /api/auth/register
 * Validates: Requirements 1.1, 1.2, 1.6
 */
async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({ name, email, password: hashedPassword });

    const token = signToken(user._id);

    return res.status(201).json({
      success: true,
      data: { name: user.name, email: user.email, token },
    });
  } catch (err) {
    // MongoDB duplicate key error
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ success: false, message: 'Email already in use' });
    }
    throw err;
  }
}

/**
 * POST /api/auth/login
 * Validates: Requirements 2.1, 2.2, 2.3, 2.5
 */
async function login(req, res) {
  const { email, password } = req.body;

  // Include password field which is excluded by default (select: false)
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return res
      .status(401)
      .json({ success: false, message: 'Invalid credentials' });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res
      .status(401)
      .json({ success: false, message: 'Invalid credentials' });
  }

  const token = signToken(user._id);

  return res.status(200).json({
    success: true,
    data: { name: user.name, email: user.email, token },
  });
}

module.exports = { register, login };

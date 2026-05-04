const { body } = require('express-validator');

/**
 * Validation chains for POST /api/auth/register.
 * Validates: Requirements 1.3, 1.4, 1.5
 */
const registerValidator = [
  body('name')
    .exists({ checkFalsy: true })
    .withMessage('Name is required')
    .notEmpty()
    .withMessage('Name is required')
    .trim(),

  body('email')
    .exists({ checkFalsy: true })
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),

  body('password')
    .exists({ checkFalsy: true })
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
];

/**
 * Validation chains for POST /api/auth/login.
 * Validates: Requirements 2.4
 */
const loginValidator = [
  body('email')
    .exists({ checkFalsy: true })
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email format'),

  body('password')
    .exists({ checkFalsy: true })
    .withMessage('Password is required')
    .notEmpty()
    .withMessage('Password is required'),
];

module.exports = { registerValidator, loginValidator };

const { body } = require('express-validator');

/**
 * Validation chains for POST /api/posts (create).
 * Validates: Requirements 5.2
 */
const createPostValidator = [
  body('title')
    .exists({ checkFalsy: true })
    .withMessage('Title is required')
    .notEmpty()
    .withMessage('Title is required')
    .trim(),

  body('description')
    .exists({ checkFalsy: true })
    .withMessage('Description is required')
    .notEmpty()
    .withMessage('Description is required')
    .trim(),
];

/**
 * Validation chains for PUT /api/posts/:id (update).
 * Fields are optional — only validated when present.
 * Validates: Requirements 3.5, 3.6
 */
const updatePostValidator = [
  body('title')
    .optional()
    .notEmpty()
    .withMessage('Title is required')
    .trim(),

  body('description')
    .optional()
    .notEmpty()
    .withMessage('Description is required')
    .trim(),
];

module.exports = { createPostValidator, updatePostValidator };

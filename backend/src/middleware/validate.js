const { validationResult } = require('express-validator');

/**
 * Validate middleware — checks express-validator results.
 * Returns 400 with the first validation error message if any errors exist.
 * Otherwise calls next().
 */
function validate(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res
      .status(400)
      .json({ success: false, message: errors.array()[0].msg });
  }

  next();
}

module.exports = validate;

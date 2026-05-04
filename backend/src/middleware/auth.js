const jwt = require('jsonwebtoken');

/**
 * Auth middleware — verifies Bearer JWT from the Authorization header.
 * Attaches req.user = { userId } on success.
 * Returns 401 on missing header, wrong format, expired, or invalid token.
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const token = authHeader.slice(7); // strip "Bearer "

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { userId: decoded.userId };
    next();
  } catch (err) {
    if (
      err instanceof jwt.TokenExpiredError ||
      err instanceof jwt.JsonWebTokenError
    ) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    next(err);
  }
}

module.exports = authMiddleware;

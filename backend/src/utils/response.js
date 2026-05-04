/**
 * Sends a standardised success response.
 *
 * @param {import('express').Response} res - Express response object
 * @param {*} data - Payload to include in the `data` field
 * @param {number} [status=200] - HTTP status code
 */
function sendSuccess(res, data, status = 200) {
  return res.status(status).json({ success: true, data });
}

/**
 * Sends a standardised error response.
 *
 * @param {import('express').Response} res - Express response object
 * @param {string} message - Human-readable error description
 * @param {number} [status=400] - HTTP status code
 */
function sendError(res, message, status = 400) {
  return res.status(status).json({ success: false, message });
}

module.exports = { sendSuccess, sendError };

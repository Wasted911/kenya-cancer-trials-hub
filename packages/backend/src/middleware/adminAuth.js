const logger = require('../utils/logger');

/**
 * Admin authentication middleware.
 * Checks for a valid X-Admin-Key header.
 */
function adminAuth(req, res, next) {
  const adminKey = process.env.ADMIN_KEY;
  const provided = req.headers['x-admin-key'];

  if (!adminKey) {
    logger.warn('ADMIN_KEY not configured — admin routes are unprotected');
    return next();
  }

  if (!provided || provided !== adminKey) {
    return res.status(401).json({
      error: true,
      statusCode: 401,
      message: 'Unauthorized — invalid or missing X-Admin-Key header',
    });
  }

  next();
}

module.exports = adminAuth;

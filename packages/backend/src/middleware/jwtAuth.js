const jwt    = require('jsonwebtoken');
const { logger } = require('../utils/logger');

const JWT_SECRET = process.env.JWT_SECRET || 'cmms-dev-secret-change-in-production';

/**
 * JWT authentication middleware.
 * Validates Bearer token and attaches req.user = { id, email, role, name }.
 */
function jwtAuth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: true, message: 'Authentication required' });
  }

  const token = header.slice(7);

  try {
    const payload = jwt.verify(token, JWT_SECRET);

    if (payload.type !== 'access') {
      return res.status(401).json({ error: true, message: 'Invalid token type' });
    }

    req.user = {
      id: payload.id,
      email: payload.email,
      role: payload.role,
      name: payload.name,
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: true, message: 'Token expired' });
    }
    logger.error('JWT verification failed:', err.message);
    return res.status(401).json({ error: true, message: 'Invalid token' });
  }
}

/**
 * Role guard middleware factory.
 * Usage: requireRole('ADMIN', 'ONCOLOGIST')
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: true, message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: true,
        message: `Access denied. Required role: ${roles.join(' or ')}`,
      });
    }

    next();
  };
}

module.exports = { jwtAuth, requireRole };

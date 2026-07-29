const rateLimit = require('express-rate-limit');

const rateLimiter = rateLimit({
  windowMs:        60_000,
  max:             200,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { error: true, statusCode: 429, message: 'Too many requests' },
});

module.exports = { rateLimiter };

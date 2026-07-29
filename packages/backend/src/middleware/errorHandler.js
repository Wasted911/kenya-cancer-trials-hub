const { logger } = require('../utils/logger');

function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || err.status || 500;
  logger.error(err.message, { stack: err.stack, statusCode });
  res.status(statusCode).json({
    error:      true,
    statusCode,
    message:    err.message || 'Internal server error',
  });
}

module.exports = { errorHandler };

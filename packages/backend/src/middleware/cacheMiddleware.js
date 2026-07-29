const cacheService = require('../services/cache.service');
const logger = require('../utils/logger');

/**
 * Redis response caching middleware.
 * Caches GET responses keyed by route path + sorted query string.
 * @param {number} ttl - Cache TTL in seconds (default: 3600)
 */
function cacheMiddleware(ttl = 3600) {
  return async (req, res, next) => {
    if (req.method !== 'GET') return next();

    const cacheKey = cacheService.buildKey(req.originalUrl);

    try {
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        logger.debug(`Cache HIT: ${cacheKey}`);
        return res.json(cached);
      }
    } catch (err) {
      logger.warn('Cache read error — proceeding without cache', { error: err.message });
    }

    // Store original json method to intercept
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      // Cache the response asynchronously
      cacheService.set(cacheKey, body, ttl).catch((err) => {
        logger.warn('Cache write error', { error: err.message });
      });
      return originalJson(body);
    };

    next();
  };
}

module.exports = cacheMiddleware;

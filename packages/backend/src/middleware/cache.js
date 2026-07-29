const { get, set } = require('../services/cache.service');

function cacheMiddleware(ttl = 300) {
  return async (req, res, next) => {
    if (req.method !== 'GET') return next();
    const key = `cache:${req.originalUrl}`;
    try {
      const cached = await get(key);
      if (cached) {
        res.setHeader('X-Cache', 'HIT');
        return res.json(JSON.parse(cached));
      }
    } catch (_) { /* Redis miss — continue */ }

    const originalJson = res.json.bind(res);
    res.json = async (data) => {
      try { await set(key, JSON.stringify(data), ttl); } catch (_) {}
      res.setHeader('X-Cache', 'MISS');
      return originalJson(data);
    };
    next();
  };
}

module.exports = { cacheMiddleware };

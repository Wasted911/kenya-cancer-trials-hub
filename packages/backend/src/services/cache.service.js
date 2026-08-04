const Redis = require('ioredis');
const { logger } = require('../utils/logger');

let redis = null;
let redisAvailable = false;

async function connectRedis() {
  const url = process.env.REDIS_URL;
  if (!url) {
    logger.info('REDIS_URL not set — running without cache (this is fine)');
    return;
  }

  try {
    redis = new Redis(url, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        if (times > 3) {
          logger.warn('Redis retry limit reached — disabling cache');
          return null;            // stop retrying
        }
        return Math.min(times * 500, 3000);
      },
      lazyConnect: true,          // don't auto-connect until we call .connect()
    });

    redis.on('connect', () => { redisAvailable = true;  logger.info('Redis connected'); });
    redis.on('close',   () => { redisAvailable = false; });
    redis.on('error',   () => { redisAvailable = false; }); // single silent handler

    await redis.connect();
  } catch (err) {
    logger.warn(`Redis unavailable (${err.message}) — running without cache`);
    redis = null;
    redisAvailable = false;
  }
}

async function get(key) {
  if (!redisAvailable) return null;
  try { return await redis.get(key); } catch { return null; }
}

async function set(key, val, ttl = 3600) {
  if (!redisAvailable) return;
  try { await redis.set(key, val, 'EX', ttl); } catch { /* skip */ }
}

async function del(key) {
  if (!redisAvailable) return;
  try { await redis.del(key); } catch { /* skip */ }
}

async function invalidateAll(prefix = 'cache:') {
  if (!redisAvailable) return;
  try {
    const keys = await redis.keys(`${prefix}*`);
    if (keys?.length) await redis.del(...keys);
  } catch { /* skip */ }
}

function buildKey(url) {
  return `cache:${url}`;
}

module.exports = { connectRedis, get, set, del, invalidateAll, buildKey };

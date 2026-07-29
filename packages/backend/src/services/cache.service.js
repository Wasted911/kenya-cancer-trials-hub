const Redis = require('ioredis');
const { logger } = require('../utils/logger');

let redis;

async function connectRedis() {
  redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
    retryStrategy: () => null
  });
  redis.on('connect', () => logger.info('Redis connected'));
  redis.on('error',   err => logger.error('Redis error', { error: err.message }));
}

async function get(key)         { return redis?.get(key) || null; }
async function set(key, val, ttl = 3600) { return redis?.set(key, val, 'EX', ttl); }
async function del(key)         { return redis?.del(key); }
async function invalidateAll(prefix = 'cache:') {
  const keys = await redis?.keys(`${prefix}*`);
  if (keys?.length) await redis.del(...keys);
}

module.exports = { connectRedis, get, set, del, invalidateAll };

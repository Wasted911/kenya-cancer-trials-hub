const { Router }  = require('express');
const { runSync } = require('../services/sync.service');
const { pool }    = require('../db');
const { logger }  = require('../utils/logger');
const { invalidateAll } = require('../services/cache.service');

const router = Router();

router.get('/status', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM sync_log ORDER BY started_at DESC LIMIT 5'
    );
    res.json({ data: rows });
  } catch (err) { next(err); }
});

router.post('/trigger', async (req, res, next) => {
  const key = req.headers['x-admin-key'];
  if (key !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: true, statusCode: 401, message: 'Unauthorised' });
  }
  try {
    logger.info('Manual sync triggered');
    const summary = await runSync();
    await invalidateAll('cache:');
    res.json({ success: true, summary });
  } catch (err) { next(err); }
});

module.exports = router;

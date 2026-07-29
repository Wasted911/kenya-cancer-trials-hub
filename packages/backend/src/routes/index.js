const { Router } = require('express');
const syncRoutes = require('./sync.routes');
const trialsRoutes = require('./trials.routes');
const analyticsRoutes = require('./analytics.routes');
const pool = require('../db');

const router = Router();

router.use('/sync', syncRoutes);
router.use('/trials', trialsRoutes);
router.use('/analytics', analyticsRoutes);

router.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'connected', ts: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'error', db: 'disconnected', ts: new Date().toISOString() });
  }
});

module.exports = router;

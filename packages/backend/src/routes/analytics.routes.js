const { Router } = require('express');
const { cacheMiddleware } = require('../middleware/cache');
const analytics = require('../services/analytics.service');

const router = Router();
const cache  = cacheMiddleware(600); // 10-minute cache

// GET /api/v1/analytics — everything in one call for the dashboard
router.get('/', cache, async (_req, res, next) => {
  try {
    const [summary, statusBreakdown, topConditions, phaseBreakdown,
           topSponsors, timeline, lastSync] = await Promise.all([
      analytics.getSummary(),
      analytics.getStatusBreakdown(),
      analytics.getTopConditions(15),
      analytics.getPhaseBreakdown(),
      analytics.getTopSponsors(10),
      analytics.getTimeline(),
      analytics.getLastSync(),
    ]);

    res.json({
      summary: {
        total:          parseInt(summary.total),
        recruiting:     parseInt(summary.recruiting),
        completed:      parseInt(summary.completed),
        notYet:         parseInt(summary.not_yet),
        active:         parseInt(summary.active),
        terminated:     parseInt(summary.terminated),
        uniqueSponsors: parseInt(summary.unique_sponsors),
        uniqueConditions: parseInt(summary.unique_conditions),
      },
      statusBreakdown:  statusBreakdown.map(r => ({ status: r.status, count: parseInt(r.count) })),
      topConditions:    topConditions.map(r => ({ condition: r.condition, count: parseInt(r.count) })),
      phaseBreakdown:   phaseBreakdown.map(r => ({ phase: r.phase, count: parseInt(r.count) })),
      topSponsors:      topSponsors.map(r => ({ sponsor: r.sponsor, count: parseInt(r.count) })),
      timeline:         timeline.map(r => ({ year: r.year, count: parseInt(r.count) })),
      lastSync,
    });
  } catch (err) { next(err); }
});

// GET /api/v1/analytics/conditions — full ranked list
router.get('/conditions', cache, async (_req, res, next) => {
  try {
    const { pool } = require('../db');
    const { rows } = await pool.query(`
      SELECT condition, COUNT(*) AS count
      FROM conditions GROUP BY condition ORDER BY count DESC
    `);
    res.json({ data: rows.map(r => ({ condition: r.condition, count: parseInt(r.count) })) });
  } catch (err) { next(err); }
});

module.exports = router;

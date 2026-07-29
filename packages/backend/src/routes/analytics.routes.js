const express = require('express');
const pool = require('../db');
const cache = require('../services/cache.service');

const router = express.Router();

/**
 * Middleware to cache analytics responses.
 */
const cacheMiddleware = async (req, res, next) => {
  try {
    const key = `analytics:${req.path}`;
    const cached = await cache.get(key);
    if (cached) {
      return res.json(JSON.parse(cached));
    }
    
    // Patch res.json to cache the output before sending
    const originalJson = res.json;
    res.json = function (body) {
      cache.set(key, JSON.stringify(body), 3600).catch(console.error);
      return originalJson.call(this, body);
    };
    next();
  } catch (error) {
    next();
  }
};

router.use(cacheMiddleware);

/**
 * GET /api/v1/analytics/summary
 */
router.get('/summary', async (req, res, next) => {
  try {
    const counts = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM trials) as total,
        (SELECT COUNT(*) FROM trials WHERE overall_status = 'RECRUITING') as recruiting,
        (SELECT COUNT(*) FROM trials WHERE overall_status = 'COMPLETED') as completed,
        (SELECT COUNT(*) FROM trials WHERE overall_status = 'ACTIVE_NOT_RECRUITING') as active_not_recruiting,
        (SELECT COUNT(*) FROM trials WHERE overall_status = 'NOT_YET_RECRUITING') as not_yet_recruiting,
        (SELECT COUNT(DISTINCT lead_sponsor) FROM trials WHERE lead_sponsor IS NOT NULL) as unique_sponsors,
        (SELECT COUNT(DISTINCT condition_name) FROM conditions) as unique_conditions
    `);
    
    const row = counts.rows[0];
    res.json({
      total: parseInt(row.total, 10),
      recruiting: parseInt(row.recruiting, 10),
      completed: parseInt(row.completed, 10),
      activeNotRecruiting: parseInt(row.active_not_recruiting, 10),
      notYetRecruiting: parseInt(row.not_yet_recruiting, 10),
      uniqueSponsors: parseInt(row.unique_sponsors, 10),
      uniqueConditions: parseInt(row.unique_conditions, 10),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/v1/analytics/status
 */
router.get('/status', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT overall_status as status, COUNT(*) as count 
      FROM trials 
      GROUP BY overall_status 
      ORDER BY count DESC
    `);
    res.json({
      data: result.rows.map(r => ({ status: r.status, count: parseInt(r.count, 10) }))
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/v1/analytics/phases
 */
router.get('/phases', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT phase, COUNT(*) as count 
      FROM (
        SELECT unnest(phases) as phase FROM trials WHERE phases IS NOT NULL AND array_length(phases, 1) > 0
        UNION ALL
        SELECT 'NA' as phase FROM trials WHERE phases IS NULL OR array_length(phases, 1) IS NULL
      ) as p
      GROUP BY phase
    `);
    
    const order = { 'EARLY_PHASE1': 0, 'PHASE1': 1, 'PHASE2': 2, 'PHASE3': 3, 'PHASE4': 4, 'NA': 5 };
    const data = result.rows.map(r => ({ phase: r.phase, count: parseInt(r.count, 10) }));
    data.sort((a, b) => (order[a.phase] ?? 99) - (order[b.phase] ?? 99));

    res.json({ data });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/v1/analytics/conditions
 */
router.get('/conditions', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT condition_name as condition, COUNT(*) as count 
      FROM conditions 
      GROUP BY condition_name 
      ORDER BY count DESC
    `);
    res.json({
      data: result.rows.map(r => ({ condition: r.condition, count: parseInt(r.count, 10) }))
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/v1/analytics/sponsors
 */
router.get('/sponsors', async (req, res, next) => {
  try {
    // Only fetch LEAD sponsors based on how Phase 1 structured the data or from trials.lead_sponsor
    const result = await pool.query(`
      SELECT lead_sponsor as sponsor, COUNT(*) as count 
      FROM trials 
      WHERE lead_sponsor IS NOT NULL
      GROUP BY lead_sponsor 
      ORDER BY count DESC 
      LIMIT 50
    `);
    res.json({
      data: result.rows.map(r => ({ sponsor: r.sponsor, count: parseInt(r.count, 10) }))
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/v1/analytics/timeline
 */
router.get('/timeline', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT substring(start_date from 1 for 4) as year, COUNT(*) as count 
      FROM trials 
      WHERE start_date IS NOT NULL 
      GROUP BY year 
      ORDER BY year ASC
    `);
    res.json({
      data: result.rows.map(r => ({ year: r.year, count: parseInt(r.count, 10) }))
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/v1/analytics/locations
 */
router.get('/locations', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT facility, city, country, lat, lng, COUNT(*) as "trialCount"
      FROM locations
      WHERE lat IS NOT NULL AND lng IS NOT NULL
      GROUP BY facility, city, country, lat, lng
      ORDER BY "trialCount" DESC
    `);
    res.json({
      data: result.rows.map(r => ({
        facility: r.facility,
        city: r.city,
        country: r.country,
        lat: parseFloat(r.lat),
        lng: parseFloat(r.lng),
        trialCount: parseInt(r.trialCount, 10)
      }))
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

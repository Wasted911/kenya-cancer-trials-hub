const { Router } = require('express');
const { pool }            = require('../db');
const { cacheMiddleware } = require('../middleware/cache');

const router = Router();

// GET /api/v1/locations — all Kenya trial facility locations
router.get('/', cacheMiddleware(1800), async (_req, res, next) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        l.facility,
        l.city,
        l.country,
        l.latitude,
        l.longitude,
        COUNT(DISTINCT l.trial_nct_id)                                           AS trial_count,
        COUNT(DISTINCT l.trial_nct_id)
          FILTER (WHERE t.overall_status = 'RECRUITING')                         AS recruiting_count,
        BOOL_OR(t.overall_status = 'RECRUITING')                                 AS has_recruiting
      FROM locations l
      JOIN trials t ON t.nct_id = l.trial_nct_id
      WHERE l.country = 'Kenya'
        AND l.latitude  IS NOT NULL
        AND l.longitude IS NOT NULL
      GROUP BY l.facility, l.city, l.country, l.latitude, l.longitude
      ORDER BY trial_count DESC
    `);

    res.json({
      data: rows.map(r => ({
        facility:         r.facility,
        city:             r.city,
        country:          r.country,
        latitude:         parseFloat(r.latitude),
        longitude:        parseFloat(r.longitude),
        trialCount:       parseInt(r.trial_count),
        recruitingCount:  parseInt(r.recruiting_count),
        hasRecruiting:    r.has_recruiting,
      })),
    });
  } catch (err) { next(err); }
});

module.exports = router;

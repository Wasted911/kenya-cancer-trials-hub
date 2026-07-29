const { pool } = require('../db');

async function getSummary() {
  const { rows } = await pool.query(`
    SELECT
      COUNT(*)                                                   AS total,
      COUNT(*) FILTER (WHERE overall_status = 'RECRUITING')      AS recruiting,
      COUNT(*) FILTER (WHERE overall_status = 'COMPLETED')       AS completed,
      COUNT(*) FILTER (WHERE overall_status = 'NOT_YET_RECRUITING') AS not_yet,
      COUNT(*) FILTER (WHERE overall_status = 'ACTIVE_NOT_RECRUITING') AS active,
      COUNT(*) FILTER (WHERE overall_status = 'TERMINATED')      AS terminated,
      (SELECT COUNT(DISTINCT name) FROM sponsors WHERE role='LEAD') AS unique_sponsors,
      (SELECT COUNT(DISTINCT condition) FROM conditions)          AS unique_conditions
    FROM trials
  `);
  return rows[0];
}

async function getStatusBreakdown() {
  const { rows } = await pool.query(`
    SELECT overall_status AS status, COUNT(*) AS count
    FROM trials
    WHERE overall_status IS NOT NULL
    GROUP BY overall_status
    ORDER BY count DESC
  `);
  return rows;
}

async function getTopConditions(limit = 15) {
  const { rows } = await pool.query(`
    SELECT condition, COUNT(*) AS count
    FROM conditions
    GROUP BY condition
    ORDER BY count DESC
    LIMIT $1
  `, [limit]);
  return rows;
}

async function getPhaseBreakdown() {
  const { rows } = await pool.query(`
    SELECT
      CASE
        WHEN phase = 'PHASE1'       THEN 'Phase 1'
        WHEN phase = 'PHASE2'       THEN 'Phase 2'
        WHEN phase = 'PHASE3'       THEN 'Phase 3'
        WHEN phase = 'PHASE4'       THEN 'Phase 4'
        WHEN phase = 'EARLY_PHASE1' THEN 'Early Phase 1'
        ELSE 'N/A'
      END AS phase,
      COUNT(*) AS count
    FROM trials, unnest(phases) AS phase
    GROUP BY phase
    ORDER BY count DESC
  `);
  return rows;
}

async function getTopSponsors(limit = 10) {
  const { rows } = await pool.query(`
    SELECT name AS sponsor, COUNT(*) AS count
    FROM sponsors
    WHERE role = 'LEAD' AND name IS NOT NULL
    GROUP BY name
    ORDER BY count DESC
    LIMIT $1
  `, [limit]);
  return rows;
}

async function getTimeline() {
  const { rows } = await pool.query(`
    SELECT
      SUBSTRING(start_date FROM 1 FOR 4) AS year,
      COUNT(*) AS count
    FROM trials
    WHERE start_date IS NOT NULL
      AND start_date ~ '^[0-9]{4}'
      AND SUBSTRING(start_date FROM 1 FOR 4)::int BETWEEN 2000 AND 2030
    GROUP BY year
    ORDER BY year ASC
  `);
  return rows;
}

async function getLastSync() {
  const { rows } = await pool.query(`
    SELECT started_at, completed_at, status, records_fetched, duration_ms
    FROM sync_log
    ORDER BY id DESC
    LIMIT 1
  `);
  return rows[0] || null;
}

module.exports = {
  getSummary,
  getStatusBreakdown,
  getTopConditions,
  getPhaseBreakdown,
  getTopSponsors,
  getTimeline,
  getLastSync,
};

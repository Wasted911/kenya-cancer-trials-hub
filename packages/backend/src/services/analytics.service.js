const { query } = require('../db');

/**
 * Analytics service — computes aggregate statistics
 * using PostgreSQL queries (not in-memory JS).
 */

/**
 * Get summary KPI numbers.
 */
async function getSummary() {
  const result = await query(`
    SELECT
      COUNT(*) AS total,
      COUNT(*) FILTER (WHERE status = 'RECRUITING') AS recruiting,
      COUNT(*) FILTER (WHERE status = 'COMPLETED') AS completed,
      COUNT(*) FILTER (WHERE status = 'ACTIVE_NOT_RECRUITING') AS active_not_recruiting,
      COUNT(*) FILTER (WHERE status = 'NOT_YET_RECRUITING') AS not_yet_recruiting,
      (SELECT COUNT(DISTINCT sponsor_name) FROM trials WHERE sponsor_name IS NOT NULL) AS unique_sponsors,
      (SELECT COUNT(DISTINCT condition_name) FROM conditions) AS unique_conditions,
      MIN(start_date) AS oldest_start_year,
      MAX(start_date) AS newest_start_year
    FROM trials
  `);

  const row = result.rows[0];
  return {
    total: parseInt(row.total, 10),
    recruiting: parseInt(row.recruiting, 10),
    completed: parseInt(row.completed, 10),
    activeNotRecruiting: parseInt(row.active_not_recruiting, 10),
    notYetRecruiting: parseInt(row.not_yet_recruiting, 10),
    uniqueSponsors: parseInt(row.unique_sponsors, 10),
    uniqueConditions: parseInt(row.unique_conditions, 10),
    oldestStartYear: row.oldest_start_year,
    newestStartYear: row.newest_start_year,
  };
}

/**
 * Get condition frequency counts, descending.
 */
async function getConditions() {
  const result = await query(`
    SELECT condition_name AS condition, COUNT(*) AS count
    FROM conditions
    GROUP BY condition_name
    ORDER BY count DESC
  `);

  return {
    data: result.rows.map((r) => ({
      condition: r.condition,
      count: parseInt(r.count, 10),
    })),
  };
}

/**
 * Get phase distribution.
 */
async function getPhases() {
  const result = await query(`
    SELECT unnest(phases) AS phase, COUNT(*) AS count
    FROM trials
    GROUP BY phase
    ORDER BY
      CASE phase
        WHEN 'EARLY_PHASE1' THEN 0
        WHEN 'PHASE1' THEN 1
        WHEN 'PHASE2' THEN 2
        WHEN 'PHASE3' THEN 3
        WHEN 'PHASE4' THEN 4
        ELSE 5
      END
  `);

  return {
    data: result.rows.map((r) => ({
      phase: r.phase || 'N/A',
      count: parseInt(r.count, 10),
    })),
  };
}

/**
 * Get sponsor leaderboard (top 50).
 */
async function getSponsors() {
  const result = await query(`
    SELECT sponsor_name AS sponsor, COUNT(*) AS count
    FROM trials
    WHERE sponsor_name IS NOT NULL
    GROUP BY sponsor_name
    ORDER BY count DESC
    LIMIT 50
  `);

  return {
    data: result.rows.map((r) => ({
      sponsor: r.sponsor,
      count: parseInt(r.count, 10),
    })),
  };
}

/**
 * Get trials grouped by start year, sorted ascending.
 */
async function getTimeline() {
  const result = await query(`
    SELECT
      SUBSTRING(start_date FROM 1 FOR 4) AS year,
      COUNT(*) AS count
    FROM trials
    WHERE start_date IS NOT NULL
    GROUP BY year
    ORDER BY year ASC
  `);

  return {
    data: result.rows.map((r) => ({
      year: r.year,
      count: parseInt(r.count, 10),
    })),
  };
}

/**
 * Get all facility locations for the map.
 */
async function getLocations() {
  const result = await query(`
    SELECT
      l.city,
      l.facility,
      l.latitude AS lat,
      l.longitude AS lng,
      COUNT(DISTINCT l.nct_id) AS trial_count
    FROM locations l
    WHERE l.latitude IS NOT NULL AND l.longitude IS NOT NULL
    GROUP BY l.city, l.facility, l.latitude, l.longitude
    ORDER BY trial_count DESC
  `);

  return {
    data: result.rows.map((r) => ({
      city: r.city,
      facility: r.facility,
      lat: parseFloat(r.lat),
      lng: parseFloat(r.lng),
      trialCount: parseInt(r.trial_count, 10),
    })),
  };
}

/**
 * Get status distribution.
 */
async function getStatusDistribution() {
  const result = await query(`
    SELECT status, COUNT(*) AS count
    FROM trials
    GROUP BY status
    ORDER BY count DESC
  `);

  return {
    data: result.rows.map((r) => ({
      status: r.status,
      count: parseInt(r.count, 10),
    })),
  };
}

module.exports = {
  getSummary,
  getConditions,
  getPhases,
  getSponsors,
  getTimeline,
  getLocations,
  getStatusDistribution,
};

const express = require('express');
const pool = require('../db');

const router = express.Router();

/**
 * Format a DB trial row into the frontend's expected format.
 * Expects the row to have joined conditions, sponsors, and locations arrays as JSON.
 */
function formatTrial(row) {
  return {
    nctId: row.nct_id,
    title: row.title,
    status: row.overall_status,
    phases: row.phases || [],
    enrollment: row.enrollment,
    startDate: row.start_date,
    endDate: row.completion_date,
    description: row.brief_summary,
    eligibility: row.eligibility_criteria,
    studyType: row.study_type,
    sponsorName: row.lead_sponsor,
    conditions: row.conditions || [],
    locations: row.locations || [],
    sponsors: row.sponsors || [],
  };
}

/**
 * GET /api/v1/trials
 * List trials with filtering and pagination
 */
router.get('/', async (req, res, next) => {
  try {
    const { status, phase, condition, sort, page = 1, pageSize = 20 } = req.query;
    const limit = parseInt(pageSize, 10) || 20;
    const offset = (Math.max(parseInt(page, 10) || 1, 1) - 1) * limit;

    const conditions_sql = [];
    const values = [];
    let paramCount = 1;

    if (status) {
      conditions_sql.push(`t.overall_status = $${paramCount++}`);
      values.push(status);
    }

    if (phase) {
      conditions_sql.push(`$${paramCount++} = ANY(t.phases)`);
      values.push(phase);
    }

    if (condition) {
      conditions_sql.push(`
        EXISTS (
          SELECT 1 FROM conditions c 
          WHERE c.nct_id = t.nct_id AND c.condition_name ILIKE $${paramCount++}
        )
      `);
      values.push(`%${condition}%`);
    }

    const whereClause = conditions_sql.length > 0 ? `WHERE ${conditions_sql.join(' AND ')}` : '';

    let orderBy = 't.start_date DESC NULLS LAST';
    if (sort === 'enrollment') orderBy = 't.enrollment DESC NULLS LAST';
    if (sort === 'title') orderBy = 't.title ASC';

    // Count total
    const countQuery = `SELECT COUNT(*) FROM trials t ${whereClause}`;
    const countResult = await pool.query(countQuery, values);
    const total = parseInt(countResult.rows[0].count, 10);

    // Fetch data with joins
    values.push(limit, offset);
    const dataQuery = `
      SELECT 
        t.*,
        COALESCE(
          (SELECT json_agg(c.condition_name) FROM conditions c WHERE c.nct_id = t.nct_id),
          '[]'::json
        ) AS conditions,
        COALESCE(
          (SELECT json_agg(
            json_build_object('name', s.sponsor_name, 'type', s.sponsor_type)
          ) FROM sponsors s WHERE s.nct_id = t.nct_id),
          '[]'::json
        ) AS sponsors,
        COALESCE(
          (SELECT json_agg(
            json_build_object(
              'facility', l.facility,
              'city', l.city,
              'country', l.country,
              'lat', l.lat,
              'lng', l.lng
            )
          ) FROM locations l WHERE l.nct_id = t.nct_id),
          '[]'::json
        ) AS locations
      FROM trials t
      ${whereClause}
      ORDER BY ${orderBy}
      LIMIT $${paramCount++} OFFSET $${paramCount++}
    `;

    const result = await pool.query(dataQuery, values);

    res.json({
      data: result.rows.map(formatTrial),
      total,
      page: parseInt(page, 10),
      pageSize: limit,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/trials/search
 * Search trials using full-text search
 */
router.get('/search', async (req, res, next) => {
  try {
    const { q, page = 1, pageSize = 20 } = req.query;
    if (!q) {
      return res.json({ data: [], total: 0, page: 1, pageSize: 20 });
    }

    const limit = parseInt(pageSize, 10) || 20;
    const offset = (Math.max(parseInt(page, 10) || 1, 1) - 1) * limit;

    // Convert query to tsquery (e.g., "breast cancer" -> "breast & cancer")
    const tsQuery = q
      .trim()
      .split(/\\s+/)
      .map(word => `${word}:*`)
      .join(' & ');

    const countQuery = `
      SELECT COUNT(*) FROM trials t 
      WHERE t.search_vector @@ to_tsquery('english', $1)
    `;
    const countResult = await pool.query(countQuery, [tsQuery]);
    const total = parseInt(countResult.rows[0].count, 10);

    const dataQuery = `
      SELECT 
        t.*,
        ts_rank(t.search_vector, to_tsquery('english', $1)) as rank,
        COALESCE(
          (SELECT json_agg(c.condition_name) FROM conditions c WHERE c.nct_id = t.nct_id),
          '[]'::json
        ) AS conditions,
        COALESCE(
          (SELECT json_agg(
            json_build_object('name', s.sponsor_name, 'type', s.sponsor_type)
          ) FROM sponsors s WHERE s.nct_id = t.nct_id),
          '[]'::json
        ) AS sponsors,
        COALESCE(
          (SELECT json_agg(
            json_build_object(
              'facility', l.facility,
              'city', l.city,
              'country', l.country,
              'lat', l.lat,
              'lng', l.lng
            )
          ) FROM locations l WHERE l.nct_id = t.nct_id),
          '[]'::json
        ) AS locations
      FROM trials t
      WHERE t.search_vector @@ to_tsquery('english', $1)
      ORDER BY rank DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query(dataQuery, [tsQuery, limit, offset]);

    res.json({
      data: result.rows.map(formatTrial),
      total,
      page: parseInt(page, 10),
      pageSize: limit,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/trials/:nctId
 * Fetch single trial
 */
router.get('/:nctId', async (req, res, next) => {
  try {
    const { nctId } = req.params;
    
    const dataQuery = `
      SELECT 
        t.*,
        COALESCE(
          (SELECT json_agg(c.condition_name) FROM conditions c WHERE c.nct_id = t.nct_id),
          '[]'::json
        ) AS conditions,
        COALESCE(
          (SELECT json_agg(
            json_build_object('name', s.sponsor_name, 'type', s.sponsor_type)
          ) FROM sponsors s WHERE s.nct_id = t.nct_id),
          '[]'::json
        ) AS sponsors,
        COALESCE(
          (SELECT json_agg(
            json_build_object(
              'facility', l.facility,
              'city', l.city,
              'country', l.country,
              'lat', l.lat,
              'lng', l.lng
            )
          ) FROM locations l WHERE l.nct_id = t.nct_id),
          '[]'::json
        ) AS locations
      FROM trials t
      WHERE t.nct_id = $1
    `;

    const result = await pool.query(dataQuery, [nctId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Trial not found' });
    }

    res.json(formatTrial(result.rows[0]));
  } catch (error) {
    next(error);
  }
});

module.exports = router;

const { pool } = require('../db');

async function getTrials({ page = 1, pageSize = 20, status, phase, q, sort = 'start_date' } = {}) {
  const offset = (page - 1) * pageSize;
  const conditions = [];
  const params     = [];
  let   paramIdx   = 1;

  if (status) {
    conditions.push(`t.overall_status = $${paramIdx++}`);
    params.push(status);
  }

  if (phase) {
    conditions.push(`$${paramIdx++} = ANY(t.phases)`);
    params.push(phase);
  }

  if (q) {
    conditions.push(`t.search_vector @@ plainto_tsquery('english', $${paramIdx++})`);
    params.push(q);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const orderMap = {
    start_date:       't.start_date DESC NULLS LAST',
    enrollment:       't.enrollment_count DESC NULLS LAST',
    title:            't.title ASC',
  };
  const orderBy = orderMap[sort] || orderMap.start_date;

  const dataQuery = `
    SELECT
      t.nct_id, t.title, t.overall_status, t.phases, t.study_type,
      t.enrollment_count, t.start_date, t.completion_date,
      t.sponsor_name, t.sponsor_class, t.eligibility_sex,
      t.eligibility_min_age, t.eligibility_max_age,
      t.healthy_volunteers, t.brief_summary,
      ARRAY_AGG(DISTINCT c.condition) FILTER (WHERE c.condition IS NOT NULL) AS conditions,
      ARRAY_AGG(DISTINCT l.city) FILTER (WHERE l.city IS NOT NULL) AS cities
    FROM trials t
    LEFT JOIN conditions c ON c.trial_nct_id = t.nct_id
    LEFT JOIN locations  l ON l.trial_nct_id = t.nct_id
    ${where}
    GROUP BY t.id
    ORDER BY ${orderBy}
    LIMIT $${paramIdx++} OFFSET $${paramIdx++}
  `;

  const countQuery = `SELECT COUNT(DISTINCT t.id) AS total FROM trials t ${where}`;

  const [dataResult, countResult] = await Promise.all([
    pool.query(dataQuery,  [...params, pageSize, offset]),
    pool.query(countQuery, params),
  ]);

  return {
    data:       dataResult.rows,
    total:      parseInt(countResult.rows[0].total),
    page:       parseInt(page),
    pageSize:   parseInt(pageSize),
    totalPages: Math.ceil(countResult.rows[0].total / pageSize),
  };
}

async function getTrialById(nctId) {
  const { rows: [trial] } = await pool.query(`
    SELECT t.*,
      ARRAY_AGG(DISTINCT c.condition) FILTER (WHERE c.condition IS NOT NULL) AS conditions,
      JSON_AGG(DISTINCT jsonb_build_object(
        'facility', l.facility, 'city', l.city, 'country', l.country,
        'latitude', l.latitude, 'longitude', l.longitude, 'status', l.status
      )) FILTER (WHERE l.id IS NOT NULL) AS locations,
      JSON_AGG(DISTINCT jsonb_build_object('name', s.name, 'class', s.class, 'role', s.role))
        FILTER (WHERE s.id IS NOT NULL) AS sponsors
    FROM trials t
    LEFT JOIN conditions c ON c.trial_nct_id = t.nct_id
    LEFT JOIN locations  l ON l.trial_nct_id = t.nct_id
    LEFT JOIN sponsors   s ON s.trial_nct_id = t.nct_id
    WHERE t.nct_id = $1
    GROUP BY t.id
  `, [nctId]);
  return trial || null;
}

module.exports = { getTrials, getTrialById };

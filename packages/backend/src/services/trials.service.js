const { query } = require('../db');
const { parsePagination, paginatedResponse } = require('../utils/pagination');

/**
 * Trials service — CRUD operations and search/filter logic
 * for clinical trial records.
 */

/**
 * List trials with pagination, filtering, search, and sorting.
 * @param {object} params - Query parameters
 * @returns {Promise<{ data: object[], total: number, page: number, pageSize: number, totalPages: number }>}
 */
async function listTrials(params) {
  const { page, pageSize, offset } = parsePagination(params);

  const conditions = [];
  const values = [];
  let paramIndex = 1;

  // Full-text search
  if (params.q) {
    conditions.push(`t.search_vector @@ plainto_tsquery('english', $${paramIndex})`);
    values.push(params.q);
    paramIndex++;
  }

  // Status filter
  if (params.status) {
    conditions.push(`t.status = $${paramIndex}`);
    values.push(params.status);
    paramIndex++;
  }

  // Phase filter
  if (params.phase) {
    conditions.push(`$${paramIndex} = ANY(t.phases)`);
    values.push(params.phase);
    paramIndex++;
  }

  // Condition filter (partial match on conditions table)
  if (params.condition) {
    conditions.push(`EXISTS (
      SELECT 1 FROM conditions c WHERE c.nct_id = t.nct_id
      AND LOWER(c.condition_name) LIKE LOWER($${paramIndex})
    )`);
    values.push(`%${params.condition}%`);
    paramIndex++;
  }

  const whereClause = conditions.length > 0
    ? `WHERE ${conditions.join(' AND ')}`
    : '';

  // Sorting
  const sortMap = {
    start_date: 't.start_date DESC NULLS LAST',
    enrollment: 't.enrollment DESC NULLS LAST',
    title: 't.title ASC',
  };
  const orderBy = sortMap[params.sort] || sortMap.start_date;

  // Count total
  const countResult = await query(
    `SELECT COUNT(*) as total FROM trials t ${whereClause}`,
    values
  );
  const total = parseInt(countResult.rows[0].total, 10);

  // Fetch page
  const dataResult = await query(
    `SELECT t.*,
       COALESCE(
         (SELECT json_agg(c.condition_name) FROM conditions c WHERE c.nct_id = t.nct_id),
         '[]'::json
       ) as conditions_list,
       COALESCE(
         (SELECT json_agg(json_build_object(
           'facility', l.facility, 'city', l.city, 'country', l.country,
           'latitude', l.latitude, 'longitude', l.longitude
         )) FROM locations l WHERE l.nct_id = t.nct_id),
         '[]'::json
       ) as locations_list
     FROM trials t
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    [...values, pageSize, offset]
  );

  const data = dataResult.rows.map(formatTrial);

  return paginatedResponse(data, total, page, pageSize);
}

/**
 * Get a single trial by NCT ID.
 * @param {string} nctId
 * @returns {Promise<object|null>}
 */
async function getTrialByNctId(nctId) {
  const result = await query(
    `SELECT t.*,
       COALESCE(
         (SELECT json_agg(c.condition_name) FROM conditions c WHERE c.nct_id = t.nct_id),
         '[]'::json
       ) as conditions_list,
       COALESCE(
         (SELECT json_agg(json_build_object(
           'facility', l.facility, 'city', l.city, 'country', l.country,
           'latitude', l.latitude, 'longitude', l.longitude
         )) FROM locations l WHERE l.nct_id = t.nct_id),
         '[]'::json
       ) as locations_list,
       COALESCE(
         (SELECT json_agg(json_build_object(
           'name', s.sponsor_name, 'type', s.sponsor_type
         )) FROM sponsors s WHERE s.nct_id = t.nct_id),
         '[]'::json
       ) as sponsors_list
     FROM trials t
     WHERE t.nct_id = $1`,
    [nctId]
  );

  if (result.rows.length === 0) return null;
  return formatTrial(result.rows[0]);
}

/**
 * Format a raw database row into a clean trial object.
 * @param {object} row - Database row
 * @returns {object}
 */
function formatTrial(row) {
  return {
    nctId: row.nct_id,
    title: row.title,
    status: row.status,
    phases: row.phases || [],
    enrollment: row.enrollment,
    startDate: row.start_date,
    endDate: row.end_date,
    description: row.description,
    eligibility: row.eligibility,
    studyType: row.study_type,
    sponsorName: row.sponsor_name,
    conditions: row.conditions_list || [],
    locations: row.locations_list || [],
    sponsors: row.sponsors_list || [],
    firstSeenAt: row.first_seen_at,
    updatedAt: row.updated_at,
  };
}

module.exports = { listTrials, getTrialByNctId };

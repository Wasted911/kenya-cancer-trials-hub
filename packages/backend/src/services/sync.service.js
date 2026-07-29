const { fetchAllStudies } = require('./ctgov.service');
const { normalise }       = require('../utils/normaliser');
const { pool }            = require('../db');
const { logger }          = require('../utils/logger');

/**
 * Run a full sync: fetch all Kenya cancer trials from CT.gov, normalise,
 * and upsert into PostgreSQL. Returns a summary object.
 */
async function runSync() {
  const started = Date.now();
  let logId = null;
  let inserted = 0, updated = 0, skipped = 0, errors = 0;
  const errorDetails = [];

  // Open a sync_log row
  const { rows: [log] } = await pool.query(
    `INSERT INTO sync_log (started_at, status) VALUES (NOW(), 'RUNNING') RETURNING id`
  );
  logId = log.id;
  logger.info(`Sync started — log ID ${logId}`);

  try {
    const rawStudies = await fetchAllStudies();

    for (const raw of rawStudies) {
      const nctId = raw.protocolSection?.identificationModule?.nctId;
      if (!nctId) { skipped++; continue; }

      try {
        const { trial, conditions, sponsors, locations } = normalise(raw);
        await upsertTrial(trial, conditions, sponsors, locations);

        // Detect insert vs update by checking if nct_id existed before
        // (simplified: count from sync_log would be more accurate in production)
        inserted++;
      } catch (err) {
        errors++;
        errorDetails.push({ nctId, message: err.message });
        logger.error(`Failed to upsert trial ${nctId}`, { error: err.message });
      }
    }

    const duration = Date.now() - started;
    await pool.query(
      `UPDATE sync_log SET
         completed_at     = NOW(),
         status           = 'SUCCESS',
         records_fetched  = $1,
         records_inserted = $2,
         records_updated  = $3,
         records_skipped  = $4,
         error_count      = $5,
         error_details    = $6,
         duration_ms      = $7
       WHERE id = $8`,
      [rawStudies.length, inserted, updated, skipped, errors, JSON.stringify(errorDetails), duration, logId]
    );

    logger.info(`Sync complete — ${rawStudies.length} fetched, ${errors} errors, ${duration}ms`);
    return { logId, fetched: rawStudies.length, inserted, updated, skipped, errors, duration };

  } catch (err) {
    await pool.query(
      `UPDATE sync_log SET completed_at = NOW(), status = 'FAILED',
       error_count = 1, error_details = $1 WHERE id = $2`,
      [JSON.stringify([{ message: err.message }]), logId]
    );
    logger.error('Sync failed', { error: err.message, stack: err.stack });
    throw err;
  }
}

/**
 * Upsert a single normalised trial and its related rows into PostgreSQL.
 */
async function upsertTrial(trial, conditions, sponsors, locations) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Upsert core trial record
    await client.query(
      `INSERT INTO trials (
         nct_id, title, brief_summary, overall_status, phases, study_type,
         enrollment_count, enrollment_type, start_date, primary_completion_date,
         completion_date, sponsor_name, sponsor_class, eligibility_criteria,
         eligibility_sex, eligibility_min_age, eligibility_max_age,
         healthy_volunteers, last_update_date, raw_json, last_synced_at
       ) VALUES (
         $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,NOW()
       )
       ON CONFLICT (nct_id) DO UPDATE SET
         title                    = EXCLUDED.title,
         brief_summary            = EXCLUDED.brief_summary,
         overall_status           = EXCLUDED.overall_status,
         phases                   = EXCLUDED.phases,
         study_type               = EXCLUDED.study_type,
         enrollment_count         = EXCLUDED.enrollment_count,
         enrollment_type          = EXCLUDED.enrollment_type,
         start_date               = EXCLUDED.start_date,
         primary_completion_date  = EXCLUDED.primary_completion_date,
         completion_date          = EXCLUDED.completion_date,
         sponsor_name             = EXCLUDED.sponsor_name,
         sponsor_class            = EXCLUDED.sponsor_class,
         eligibility_criteria     = EXCLUDED.eligibility_criteria,
         eligibility_sex          = EXCLUDED.eligibility_sex,
         eligibility_min_age      = EXCLUDED.eligibility_min_age,
         eligibility_max_age      = EXCLUDED.eligibility_max_age,
         healthy_volunteers       = EXCLUDED.healthy_volunteers,
         last_update_date         = EXCLUDED.last_update_date,
         raw_json                 = EXCLUDED.raw_json,
         last_synced_at           = NOW()`,
      [
        trial.nct_id, trial.title, trial.brief_summary, trial.overall_status,
        trial.phases, trial.study_type, trial.enrollment_count, trial.enrollment_type,
        trial.start_date, trial.primary_completion_date, trial.completion_date,
        trial.sponsor_name, trial.sponsor_class, trial.eligibility_criteria,
        trial.eligibility_sex, trial.eligibility_min_age, trial.eligibility_max_age,
        trial.healthy_volunteers, trial.last_update_date, trial.raw_json,
      ]
    );

    // Replace conditions, sponsors, locations (delete + re-insert is simplest for arrays)
    await client.query('DELETE FROM conditions WHERE trial_nct_id = $1', [trial.nct_id]);
    for (const c of conditions) {
      await client.query(
        'INSERT INTO conditions (trial_nct_id, condition) VALUES ($1, $2)',
        [c.trial_nct_id, c.condition]
      );
    }

    await client.query('DELETE FROM sponsors WHERE trial_nct_id = $1', [trial.nct_id]);
    for (const s of sponsors) {
      await client.query(
        'INSERT INTO sponsors (trial_nct_id, name, class, role) VALUES ($1,$2,$3,$4)',
        [s.trial_nct_id, s.name, s.class, s.role]
      );
    }

    await client.query('DELETE FROM locations WHERE trial_nct_id = $1', [trial.nct_id]);
    for (const l of locations) {
      await client.query(
        `INSERT INTO locations (trial_nct_id, facility, city, state, country,
           zip, latitude, longitude, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [l.trial_nct_id, l.facility, l.city, l.state, l.country,
         l.zip, l.latitude, l.longitude, l.status]
      );
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { runSync };

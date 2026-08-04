const { pool } = require('../db');

/**
 * Get oncologist profile by user ID.
 */
async function getProfile(userId) {
  const r = await pool.query(
    `SELECT o.*, u.name, u.email FROM oncologists o
     JOIN users u ON u.id = o.user_id WHERE o.user_id = $1`, [userId]);
  return r.rows[0] || null;
}

/**
 * Update oncologist profile.
 */
async function updateProfile(userId, data) {
  const fields = [];
  const values = [];
  let i = 1;

  const allowed = ['specialisation', 'facility', 'years_experience', 'bio', 'accepting_patients', 'npi'];

  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = $${i}`);
      values.push(data[key]);
      i++;
    }
  }

  if (fields.length === 0) return getProfile(userId);

  fields.push(`updated_at = NOW()`);
  values.push(userId);
  await pool.query(
    `UPDATE oncologists SET ${fields.join(', ')} WHERE user_id = $${i}`, values
  );
  return getProfile(userId);
}

/**
 * Get assigned patients for an oncologist.
 */
async function getPatients(userId) {
  const onc = await pool.query('SELECT id FROM oncologists WHERE user_id = $1', [userId]);
  if (onc.rows.length === 0) return [];

  const r = await pool.query(
    `SELECT m.id AS match_id, m.score, m.status, m.match_type, m.rationale, m.created_at AS matched_at,
            p.id AS patient_id, p.cancer_type, p.cancer_stage, p.journey_stage,
            p.biomarkers, p.medications, p.intake_status,
            u.name AS patient_name, u.email AS patient_email
     FROM matches m
     JOIN patients p ON p.id = m.patient_id
     JOIN users u ON u.id = p.user_id
     WHERE m.oncologist_id = $1
     ORDER BY
       CASE p.cancer_stage
         WHEN 'IV' THEN 1 WHEN 'IIIC' THEN 2 WHEN 'IIIB' THEN 3
         WHEN 'IIIA' THEN 4 WHEN 'III' THEN 5 WHEN 'IIB' THEN 6
         WHEN 'IIA' THEN 7 WHEN 'II' THEN 8 WHEN 'IB' THEN 9
         WHEN 'IA' THEN 10 WHEN 'I' THEN 11 ELSE 12
       END,
       m.created_at DESC`,
    [onc.rows[0].id]
  );
  return r.rows;
}

/**
 * Get detailed patient info (for oncologist view).
 */
async function getPatientDetail(userId, patientId) {
  // Verify the oncologist is matched to this patient
  const onc = await pool.query('SELECT id FROM oncologists WHERE user_id = $1', [userId]);
  if (onc.rows.length === 0) {
    throw Object.assign(new Error('Oncologist profile not found'), { statusCode: 404 });
  }

  const matchCheck = await pool.query(
    'SELECT id FROM matches WHERE oncologist_id = $1 AND patient_id = $2',
    [onc.rows[0].id, patientId]
  );
  if (matchCheck.rows.length === 0) {
    throw Object.assign(new Error('Not authorised to view this patient'), { statusCode: 403 });
  }

  const patient = await pool.query(
    `SELECT p.*, u.name, u.email FROM patients p
     JOIN users u ON u.id = p.user_id WHERE p.id = $1`, [patientId]);

  const journal = await pool.query(
    `SELECT rj.*, u.name AS author_name FROM recovery_journal rj
     JOIN users u ON u.id = rj.created_by
     WHERE rj.patient_id = $1 AND rj.is_shared = true
     ORDER BY rj.entry_date DESC LIMIT 30`, [patientId]);

  const matches = await pool.query(
    'SELECT * FROM matches WHERE patient_id = $1 ORDER BY score DESC', [patientId]);

  return {
    patient: patient.rows[0],
    journal: journal.rows,
    matches: matches.rows,
  };
}

/**
 * Add clinical notes to a patient's journal.
 */
async function addClinicalNote(userId, patientId, data) {
  const r = await pool.query(
    `INSERT INTO recovery_journal
     (patient_id, created_by, entry_date, clinician_notes, notes, is_shared)
     VALUES ($1, $2, $3, $4, $5, true) RETURNING *`,
    [patientId, userId, data.entryDate || new Date().toISOString().slice(0, 10),
     data.clinicianNotes || null, data.notes || null]
  );
  return r.rows[0];
}

/**
 * Update match status (accept/decline/override).
 */
async function updateMatch(userId, matchId, data) {
  const onc = await pool.query('SELECT id FROM oncologists WHERE user_id = $1', [userId]);
  if (onc.rows.length === 0) {
    throw Object.assign(new Error('Oncologist profile not found'), { statusCode: 404 });
  }

  const r = await pool.query(
    `UPDATE matches SET status = $1, clinician_override = $2, override_reason = $3,
     clinician_notes = $4, reviewed_at = NOW()
     WHERE id = $5 AND oncologist_id = $6 RETURNING *`,
    [data.status, data.override || false, data.overrideReason || null,
     data.notes || null, matchId, onc.rows[0].id]
  );

  if (r.rows.length === 0) {
    throw Object.assign(new Error('Match not found or not authorised'), { statusCode: 404 });
  }
  return r.rows[0];
}

module.exports = { getProfile, updateProfile, getPatients, getPatientDetail, addClinicalNote, updateMatch };

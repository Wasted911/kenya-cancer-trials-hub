const { pool } = require('../db');

/**
 * Get patient profile by user ID.
 */
async function getProfile(userId) {
  const r = await pool.query(
    `SELECT p.*, u.name, u.email FROM patients p
     JOIN users u ON u.id = p.user_id WHERE p.user_id = $1`, [userId]);
  return r.rows[0] || null;
}

/**
 * Update patient profile.
 */
async function updateProfile(userId, data) {
  const fields = [];
  const values = [];
  let i = 1;

  const allowed = [
    'cancer_type', 'cancer_subtype', 'cancer_stage', 'biomarkers',
    'comorbidities', 'medications', 'allergies', 'county', 'city',
    'phone', 'sex', 'date_of_birth', 'intake_status', 'journey_stage',
    'latitude', 'longitude',
  ];

  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = $${i}`);
      values.push(key === 'biomarkers' || key === 'medications'
        ? JSON.stringify(data[key]) : data[key]);
      i++;
    }
  }

  if (fields.length === 0) return getProfile(userId);

  fields.push(`updated_at = NOW()`);
  if (data.intake_status === 'COMPLETE') {
    fields.push(`intake_completed_at = NOW()`);
  }

  values.push(userId);
  await pool.query(
    `UPDATE patients SET ${fields.join(', ')} WHERE user_id = $${i}`, values
  );

  return getProfile(userId);
}

/**
 * Get matches for a patient.
 */
async function getMatches(userId) {
  const patient = await pool.query('SELECT id FROM patients WHERE user_id = $1', [userId]);
  if (patient.rows.length === 0) return [];

  const r = await pool.query(
    `SELECT m.*, u.name AS oncologist_name, o.specialisation, o.facility
     FROM matches m
     LEFT JOIN oncologists o ON o.id = m.oncologist_id
     LEFT JOIN users u ON u.id = o.user_id
     WHERE m.patient_id = $1
     ORDER BY m.score DESC`,
    [patient.rows[0].id]
  );
  return r.rows;
}

/**
 * Get recovery journal entries for a patient.
 */
async function getJournal(userId, limit = 30) {
  const patient = await pool.query('SELECT id FROM patients WHERE user_id = $1', [userId]);
  if (patient.rows.length === 0) return [];

  const r = await pool.query(
    `SELECT rj.*, u.name AS author_name, u.role AS author_role
     FROM recovery_journal rj
     JOIN users u ON u.id = rj.created_by
     WHERE rj.patient_id = $1
     ORDER BY rj.entry_date DESC, rj.created_at DESC
     LIMIT $2`,
    [patient.rows[0].id, limit]
  );
  return r.rows;
}

/**
 * Add a journal entry.
 */
async function addJournalEntry(userId, data) {
  const patient = await pool.query('SELECT id FROM patients WHERE user_id = $1', [userId]);
  if (patient.rows.length === 0) {
    throw Object.assign(new Error('Patient profile not found'), { statusCode: 404 });
  }

  const r = await pool.query(
    `INSERT INTO recovery_journal
     (patient_id, created_by, entry_date, symptoms, vitals, medications_taken, mood, pain_level, notes, is_shared)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
    [patient.rows[0].id, userId, data.entryDate || new Date().toISOString().slice(0, 10),
     JSON.stringify(data.symptoms || []), JSON.stringify(data.vitals || {}),
     JSON.stringify(data.medicationsTaken || []), data.mood || null,
     data.painLevel ?? null, data.notes || null, data.isShared !== false]
  );
  return r.rows[0];
}

/**
 * Update medications for a patient.
 */
async function updateMedications(userId, medications) {
  await pool.query(
    'UPDATE patients SET medications = $1, updated_at = NOW() WHERE user_id = $2',
    [JSON.stringify(medications), userId]
  );
  return { success: true, medications };
}

module.exports = { getProfile, updateProfile, getMatches, getJournal, addJournalEntry, updateMedications };

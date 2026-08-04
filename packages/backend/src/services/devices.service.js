const { pool } = require('../db');

/**
 * List all devices with optional filters.
 */
async function listDevices({ type, status, search, limit = 50, offset = 0 } = {}) {
  const conditions = [];
  const values = [];
  let i = 1;

  if (type) { conditions.push(`device_type = $${i++}`); values.push(type); }
  if (status) { conditions.push(`regulatory_status = $${i++}`); values.push(status); }
  if (search) { conditions.push(`(device_name ILIKE $${i} OR manufacturer ILIKE $${i})`); values.push(`%${search}%`); i++; }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const r = await pool.query(
    `SELECT d.*, u.name AS created_by_name
     FROM devices d LEFT JOIN users u ON u.id = d.created_by
     ${where} ORDER BY d.updated_at DESC LIMIT $${i} OFFSET $${i + 1}`,
    [...values, limit, offset]
  );

  const countR = await pool.query(`SELECT COUNT(*) FROM devices ${where}`, values);

  return { data: r.rows, total: parseInt(countR.rows[0].count) };
}

/**
 * Get single device by ID.
 */
async function getDevice(deviceId) {
  const r = await pool.query(
    `SELECT d.*, u.name AS created_by_name FROM devices d
     LEFT JOIN users u ON u.id = d.created_by WHERE d.id = $1`, [deviceId]);
  if (r.rows.length === 0) throw Object.assign(new Error('Device not found'), { statusCode: 404 });
  return r.rows[0];
}

/**
 * Create a new device entry.
 */
async function createDevice(userId, data) {
  const traceId = `DEV-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const r = await pool.query(
    `INSERT INTO devices
     (device_name, device_type, manufacturer, model_number, description,
      regulatory_status, approval_phase, trial_nct_id, lifecycle_stage,
      traceability_id, country_of_origin, metadata, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
    [data.deviceName, data.deviceType, data.manufacturer || null,
     data.modelNumber || null, data.description || null,
     data.regulatoryStatus || 'CONCEPT', data.approvalPhase || null,
     data.trialNctId || null, data.lifecycleStage || 'DEVELOPMENT',
     traceId, data.countryOfOrigin || 'Kenya',
     JSON.stringify(data.metadata || {}), userId]
  );

  // Log creation in audit trail
  await pool.query(
    `INSERT INTO device_audit_log (device_id, user_id, action, new_value, notes)
     VALUES ($1, $2, 'CREATED', $3, 'Device registered')`,
    [r.rows[0].id, userId, JSON.stringify(r.rows[0])]
  );

  return r.rows[0];
}

/**
 * Update device (with audit trail).
 */
async function updateDevice(userId, deviceId, data) {
  const old = await getDevice(deviceId);

  const fields = [];
  const values = [];
  let i = 1;

  const allowed = [
    'device_name', 'device_type', 'manufacturer', 'model_number',
    'description', 'regulatory_status', 'approval_phase', 'trial_nct_id',
    'lifecycle_stage', 'country_of_origin', 'metadata',
  ];

  for (const key of allowed) {
    const camelKey = key.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
    if (data[camelKey] !== undefined) {
      fields.push(`${key} = $${i}`);
      values.push(key === 'metadata' ? JSON.stringify(data[camelKey]) : data[camelKey]);
      i++;
    }
  }

  if (fields.length === 0) return old;

  fields.push('updated_at = NOW()');
  values.push(deviceId);
  const r = await pool.query(
    `UPDATE devices SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`, values
  );

  // Audit log
  await pool.query(
    `INSERT INTO device_audit_log (device_id, user_id, action, old_value, new_value, notes)
     VALUES ($1, $2, 'UPDATED', $3, $4, $5)`,
    [deviceId, userId, JSON.stringify(old), JSON.stringify(r.rows[0]),
     data.auditNotes || 'Device updated']
  );

  return r.rows[0];
}

/**
 * Get audit trail for a device.
 */
async function getAuditTrail(deviceId) {
  const r = await pool.query(
    `SELECT dal.*, u.name AS user_name FROM device_audit_log dal
     LEFT JOIN users u ON u.id = dal.user_id
     WHERE dal.device_id = $1 ORDER BY dal.created_at DESC`, [deviceId]);
  return r.rows;
}

/**
 * Get device stats for dashboard.
 */
async function getStats() {
  const byType = await pool.query(
    'SELECT device_type, COUNT(*) as count FROM devices GROUP BY device_type ORDER BY count DESC');
  const byStatus = await pool.query(
    'SELECT regulatory_status, COUNT(*) as count FROM devices GROUP BY regulatory_status ORDER BY count DESC');
  const total = await pool.query('SELECT COUNT(*) FROM devices');

  return {
    total: parseInt(total.rows[0].count),
    byType: byType.rows,
    byStatus: byStatus.rows,
  };
}

module.exports = { listDevices, getDevice, createDevice, updateDevice, getAuditTrail, getStats };

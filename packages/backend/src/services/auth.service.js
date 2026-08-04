const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { pool }   = require('../db');
const { logger } = require('../utils/logger');

const JWT_SECRET      = process.env.JWT_SECRET || 'cmms-dev-secret-change-in-production';
const JWT_EXPIRES_IN  = '15m';
const REFRESH_EXPIRES = '7d';
const SALT_ROUNDS     = 12;

/**
 * Register a new user and create role-specific profile.
 */
async function register({ email, password, role, name, profileData = {} }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check if email already exists
    const existing = await client.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      throw Object.assign(new Error('Email already registered'), { statusCode: 409 });
    }

    // Hash password and create user
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const userResult = await client.query(
      `INSERT INTO users (email, password_hash, role, name)
       VALUES ($1, $2, $3, $4) RETURNING id, email, role, name, created_at`,
      [email.toLowerCase().trim(), passwordHash, role, name]
    );
    const user = userResult.rows[0];

    // Create role-specific profile
    if (role === 'PATIENT') {
      await client.query(
        `INSERT INTO patients (user_id, cancer_type, cancer_stage, county, city, phone, sex, date_of_birth)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [user.id, profileData.cancerType || null, profileData.cancerStage || null,
         profileData.county || null, profileData.city || null, profileData.phone || null,
         profileData.sex || null, profileData.dateOfBirth || null]
      );
    } else if (role === 'ONCOLOGIST') {
      await client.query(
        `INSERT INTO oncologists (user_id, npi, specialisation, facility, years_experience, bio)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [user.id, profileData.npi || null,
         profileData.specialisation || '{}', profileData.facility || null,
         profileData.yearsExperience || null, profileData.bio || null]
      );
    }

    await client.query('COMMIT');

    // Generate tokens
    const tokens = generateTokens(user);
    return { user, ...tokens };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Authenticate a user and return JWT tokens.
 */
async function login(email, password) {
  const result = await pool.query(
    'SELECT id, email, password_hash, role, name, failed_attempts, locked_until FROM users WHERE email = $1',
    [email.toLowerCase().trim()]
  );

  if (result.rows.length === 0) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  const user = result.rows[0];

  // Check if account is locked
  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    throw Object.assign(new Error('Account locked. Try again later.'), { statusCode: 423 });
  }

  // Verify password
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    // Increment failed attempts
    const newAttempts = (user.failed_attempts || 0) + 1;
    const lockUntil = newAttempts >= 5
      ? new Date(Date.now() + 15 * 60 * 1000) // Lock for 15 minutes
      : null;

    await pool.query(
      'UPDATE users SET failed_attempts = $1, locked_until = $2 WHERE id = $3',
      [newAttempts, lockUntil, user.id]
    );

    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  // Reset failed attempts and update last login
  await pool.query(
    'UPDATE users SET failed_attempts = 0, locked_until = NULL, last_login_at = NOW() WHERE id = $1',
    [user.id]
  );

  const tokens = generateTokens({
    id: user.id, email: user.email, role: user.role, name: user.name
  });

  return {
    user: { id: user.id, email: user.email, role: user.role, name: user.name },
    ...tokens,
  };
}

/**
 * Refresh an access token using a valid refresh token.
 */
function refreshToken(token) {
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.type !== 'refresh') {
      throw new Error('Invalid token type');
    }
    const accessToken = jwt.sign(
      { id: payload.id, email: payload.email, role: payload.role, type: 'access' },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    return { accessToken };
  } catch (err) {
    throw Object.assign(new Error('Invalid or expired refresh token'), { statusCode: 401 });
  }
}

/**
 * Get full user profile with role-specific data.
 */
async function getProfile(userId) {
  const userResult = await pool.query(
    'SELECT id, email, role, name, created_at, last_login_at FROM users WHERE id = $1',
    [userId]
  );

  if (userResult.rows.length === 0) {
    throw Object.assign(new Error('User not found'), { statusCode: 404 });
  }

  const user = userResult.rows[0];
  let profile = null;

  if (user.role === 'PATIENT') {
    const r = await pool.query('SELECT * FROM patients WHERE user_id = $1', [userId]);
    profile = r.rows[0] || null;
  } else if (user.role === 'ONCOLOGIST') {
    const r = await pool.query('SELECT * FROM oncologists WHERE user_id = $1', [userId]);
    profile = r.rows[0] || null;
  }

  return { ...user, profile };
}

/**
 * Generate access and refresh JWT tokens.
 */
function generateTokens(user) {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name, type: 'access' },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  const refreshToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role, type: 'refresh' },
    JWT_SECRET,
    { expiresIn: REFRESH_EXPIRES }
  );

  return { accessToken, refreshToken };
}

module.exports = { register, login, refreshToken, getProfile };

require('dotenv').config();
const { Pool } = require('pg');
const { logger } = require('../utils/logger');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  logger.error('Unexpected DB pool error', { error: err.message });
});

async function connectDb() {
  const client = await pool.connect();
  const { rows } = await client.query('SELECT NOW() AS time');
  logger.info(`PostgreSQL connected — server time: ${rows[0].time}`);
  client.release();
}

async function query(text, params) {
  return pool.query(text, params);
}

module.exports = { pool, connectDb, query };

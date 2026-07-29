const { Pool } = require('pg');
const { logger } = require('../utils/logger');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function connectDb() {
  const client = await pool.connect();
  logger.info('PostgreSQL connected');
  client.release();
}

module.exports = { pool, connectDb };

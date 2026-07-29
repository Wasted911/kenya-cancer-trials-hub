require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function validate() {
  const { rows: trials } = await pool.query('SELECT COUNT(*) FROM trials');
  console.log(`Trials count: ${trials[0].count}`);

  const { rows: conditions } = await pool.query('SELECT COUNT(*) FROM conditions');
  console.log(`Conditions count: ${conditions[0].count}`);
  
  await pool.end();
}

validate().catch(err => { console.error(err); process.exit(1); });

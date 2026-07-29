require('dotenv').config();
const { Pool } = require('pg');
const fs   = require('fs');
const path = require('path');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function migrate() {
  const dir   = path.join(__dirname, '../src/db/migrations');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort();
  for (const file of files) {
    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    console.log(`Running ${file}…`);
    await pool.query(sql);
    console.log(`  ✓ ${file}`);
  }
  await pool.end();
  console.log('All migrations complete.');
}

migrate().catch(err => { console.error(err.message); process.exit(1); });

require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function seed() {
  const seedFile = path.join(__dirname, '../src/db/seeds/snapshot.sql');
  if (fs.existsSync(seedFile)) {
    const sql = fs.readFileSync(seedFile, 'utf8');
    console.log('Running seed...');
    await pool.query(sql);
    console.log('Seed complete.');
  } else {
    console.log('No seed file found at src/db/seeds/snapshot.sql');
  }
  await pool.end();
}

seed().catch(err => { console.error(err); process.exit(1); });

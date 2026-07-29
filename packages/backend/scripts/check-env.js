// scripts/check-env.js
require('dotenv').config();
const required = [
  'DATABASE_URL','REDIS_URL','CTGOV_API_BASE',
  'CTGOV_QUERY_CONDITION','CTGOV_QUERY_LOCATION','ADMIN_KEY','PORT',
];
const missing = required.filter(k => !process.env[k]);
if (missing.length) {
  console.error('Missing:', missing.join(', '));
  process.exit(1);
} else {
  console.log('All environment variables set');
}

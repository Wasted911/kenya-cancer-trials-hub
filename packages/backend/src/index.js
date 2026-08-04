require('dotenv').config();
const app        = require('./app');
const { connectDb }       = require('./db');
const { connectRedis }    = require('./services/cache.service');
const { startScheduler }  = require('./jobs/scheduler');
const { logger }          = require('./utils/logger');

const PORT = process.env.PORT || 3001;

async function main() {
  try {
    await connectDb();
  } catch (err) {
    logger.warn('Database connection failed on startup. Proceeding without DB (endpoints will fail).', { error: err.message });
  }

  // Redis is optional — don't crash if unavailable
  try { await connectRedis(); } catch (err) {
    logger.warn('Redis skipped — running without cache', { error: err.message });
  }

  startScheduler();
  app.listen(PORT, () => logger.info(`Server running on port ${PORT}`));
}

main().catch(err => {
  logger.error('Fatal startup error', { error: err.message });
  process.exit(1);
});

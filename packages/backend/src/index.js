require('dotenv').config();
const app = require('./app');
const { logger } = require('./utils/logger');
const { connectDb } = require('./db');
const { connectRedis } = require('./services/cache.service');
const { startScheduler } = require('./jobs/scheduler');

const PORT = process.env.PORT || 3001;

async function main() {
  await connectDb();
  await connectRedis();
  await startScheduler();

  app.listen(PORT, () => {
    logger.info(`Backend listening on port ${PORT}`);
  });
}

main().catch(err => {
  logger.error('Fatal startup error', { error: err.message });
  process.exit(1);
});

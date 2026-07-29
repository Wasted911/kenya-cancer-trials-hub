const cron = require('node-cron');
const { runSync } = require('../services/sync.service');
const { logger } = require('../utils/logger');

function startScheduler() {
  const schedule = process.env.SYNC_CRON_SCHEDULE || '0 */6 * * *';
  logger.info(`Starting cron scheduler for sync job (${schedule})`);

  cron.schedule(schedule, async () => {
    logger.info('Cron triggered: Starting scheduled sync');
    try {
      await runSync();
    } catch (err) {
      logger.error('Scheduled sync failed', { error: err.message });
    }
  });

  if (process.env.SYNC_ON_STARTUP === 'true') {
    logger.info('SYNC_ON_STARTUP is true, running initial sync in background');
    runSync().catch(err => logger.error('Startup sync failed', { error: err.message }));
  }
}

module.exports = { startScheduler };

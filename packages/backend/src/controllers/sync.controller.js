const syncService = require('../services/sync.service');
const logger = require('../utils/logger');

/**
 * Sync controller — handles manual sync triggers and status checks.
 */

/**
 * POST /api/v1/sync/trigger — manually trigger a data refresh.
 */
async function triggerSync(req, res, next) {
  try {
    logger.info('Manual sync triggered via API');
    const result = await syncService.runSync();
    res.json({
      message: 'Sync completed successfully',
      ...result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/sync/status — get last sync timestamp and record count.
 */
async function getSyncStatus(req, res, next) {
  try {
    const status = await syncService.getLastSyncStatus();
    if (!status) {
      return res.json({
        message: 'No sync has been run yet',
        lastSync: null,
      });
    }
    res.json({
      lastSync: status.started_at,
      completedAt: status.completed_at,
      recordsFetched: status.records_fetched,
      recordsInserted: status.records_inserted,
      recordsUpdated: status.records_updated,
      errorCount: status.error_count,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { triggerSync, getSyncStatus };

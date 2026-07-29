const trialsService = require('../services/trials.service');

/**
 * Trials controller — handles HTTP requests for trial data.
 */

/**
 * GET /api/v1/trials — list trials with pagination, filters, and search.
 */
async function listTrials(req, res, next) {
  try {
    const result = await trialsService.listTrials(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/trials/search — full-text search (alias for listTrials with q param).
 */
async function searchTrials(req, res, next) {
  try {
    const result = await trialsService.listTrials(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/trials/:nctId — get a single trial by NCT ID.
 */
async function getTrialById(req, res, next) {
  try {
    const trial = await trialsService.getTrialByNctId(req.params.nctId);
    if (!trial) {
      return res.status(404).json({
        error: true,
        statusCode: 404,
        message: `Trial ${req.params.nctId} not found`,
      });
    }
    res.json(trial);
  } catch (err) {
    next(err);
  }
}

module.exports = { listTrials, searchTrials, getTrialById };

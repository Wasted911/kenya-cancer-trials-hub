const { Router } = require('express');
const { cacheMiddleware }         = require('../middleware/cache');
const { getTrials, getTrialById } = require('../services/trials.service');

const router = Router();

// GET /api/v1/trials
router.get('/', cacheMiddleware(120), async (req, res, next) => {
  try {
    const { page = 1, pageSize = 20, status, phase, q, sort } = req.query;
    const result = await getTrials({
      page:     Math.max(1, parseInt(page)),
      pageSize: Math.min(100, parseInt(pageSize)),
      status, phase, q, sort,
    });
    res.json(result);
  } catch (err) { next(err); }
});

// GET /api/v1/trials/:nctId
router.get('/:nctId', cacheMiddleware(600), async (req, res, next) => {
  try {
    const trial = await getTrialById(req.params.nctId);
    if (!trial) {
      const err = new Error(`Trial ${req.params.nctId} not found`);
      err.statusCode = 404;
      return next(err);
    }
    res.json({ data: trial });
  } catch (err) { next(err); }
});

module.exports = router;

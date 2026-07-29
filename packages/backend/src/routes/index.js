const { Router }  = require('express');
const analytics   = require('./analytics.routes');
const trials      = require('./trials.routes');
const locations   = require('./locations.routes');
const sync        = require('./sync.routes');

const router = Router();

router.use('/analytics', analytics);
router.use('/trials',    trials);
router.use('/locations', locations);
router.use('/sync',      sync);

router.get('/ping', (_req, res) => res.json({ pong: true, ts: Date.now() }));

module.exports = router;

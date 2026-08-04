const { Router }  = require('express');
const analytics   = require('./analytics.routes');
const trials      = require('./trials.routes');
const locations   = require('./locations.routes');
const sync        = require('./sync.routes');
const exportR     = require('./export.routes');
const auth        = require('./auth.routes');
const patient     = require('./patient.routes');
const oncologist  = require('./oncologist.routes');
const devices     = require('./devices.routes');

const router = Router();

// Public & role-gated routes
router.use('/auth',       auth);
router.use('/patient',    patient);
router.use('/oncologist', oncologist);
router.use('/devices',    devices);

// Existing routes
router.use('/analytics',  analytics);
router.use('/trials',     trials);
router.use('/locations',  locations);
router.use('/sync',       sync);
router.use('/export',     exportR);

router.get('/ping', (_req, res) => res.json({ pong: true, ts: Date.now() }));

module.exports = router;

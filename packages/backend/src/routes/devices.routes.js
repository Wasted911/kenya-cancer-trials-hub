const { Router } = require('express');
const { jwtAuth, requireRole } = require('../middleware/jwtAuth');
const devicesService = require('../services/devices.service');

const router = Router();

/**
 * Device routes — /api/v1/devices
 * Admin-only access for BIND lifecycle tracking.
 */

router.use(jwtAuth, requireRole('ADMIN'));

// List devices
router.get('/', async (req, res, next) => {
  try {
    const { type, status, search, limit, offset } = req.query;
    const result = await devicesService.listDevices({
      type, status, search,
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0,
    });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
});

// Get device stats
router.get('/stats', async (req, res, next) => {
  try {
    const stats = await devicesService.getStats();
    res.json({ success: true, data: stats });
  } catch (err) { next(err); }
});

// Get single device
router.get('/:id', async (req, res, next) => {
  try {
    const device = await devicesService.getDevice(parseInt(req.params.id));
    res.json({ success: true, data: device });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ error: true, message: err.message });
    next(err);
  }
});

// Create device
router.post('/', async (req, res, next) => {
  try {
    const device = await devicesService.createDevice(req.user.id, req.body);
    res.status(201).json({ success: true, data: device });
  } catch (err) { next(err); }
});

// Update device
router.put('/:id', async (req, res, next) => {
  try {
    const device = await devicesService.updateDevice(
      req.user.id, parseInt(req.params.id), req.body
    );
    res.json({ success: true, data: device });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ error: true, message: err.message });
    next(err);
  }
});

// Get device audit trail
router.get('/:id/audit', async (req, res, next) => {
  try {
    const trail = await devicesService.getAuditTrail(parseInt(req.params.id));
    res.json({ success: true, data: trail });
  } catch (err) { next(err); }
});

module.exports = router;

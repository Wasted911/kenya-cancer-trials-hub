const { Router } = require('express');
const { jwtAuth, requireRole } = require('../middleware/jwtAuth');
const oncologistService = require('../services/oncologist.service');

const router = Router();

/**
 * Oncologist routes — /api/v1/oncologist
 * All routes require ONCOLOGIST role.
 */

router.use(jwtAuth, requireRole('ONCOLOGIST'));

// Get oncologist profile
router.get('/profile', async (req, res, next) => {
  try {
    const profile = await oncologistService.getProfile(req.user.id);
    res.json({ success: true, data: profile });
  } catch (err) { next(err); }
});

// Update oncologist profile
router.put('/profile', async (req, res, next) => {
  try {
    const profile = await oncologistService.updateProfile(req.user.id, req.body);
    res.json({ success: true, data: profile });
  } catch (err) { next(err); }
});

// Get patient queue
router.get('/patients', async (req, res, next) => {
  try {
    const patients = await oncologistService.getPatients(req.user.id);
    res.json({ success: true, data: patients });
  } catch (err) { next(err); }
});

// Get patient detail
router.get('/patients/:patientId', async (req, res, next) => {
  try {
    const detail = await oncologistService.getPatientDetail(
      req.user.id, parseInt(req.params.patientId)
    );
    res.json({ success: true, data: detail });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ error: true, message: err.message });
    next(err);
  }
});

// Add clinical notes
router.post('/patients/:patientId/notes', async (req, res, next) => {
  try {
    const note = await oncologistService.addClinicalNote(
      req.user.id, parseInt(req.params.patientId), req.body
    );
    res.status(201).json({ success: true, data: note });
  } catch (err) { next(err); }
});

// Update match (accept/decline/override)
router.put('/matches/:matchId', async (req, res, next) => {
  try {
    const match = await oncologistService.updateMatch(
      req.user.id, parseInt(req.params.matchId), req.body
    );
    res.json({ success: true, data: match });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ error: true, message: err.message });
    next(err);
  }
});

module.exports = router;

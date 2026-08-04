const { Router } = require('express');
const { jwtAuth, requireRole } = require('../middleware/jwtAuth');
const patientService = require('../services/patient.service');

const router = Router();

/**
 * Patient routes — /api/v1/patient
 * All routes require PATIENT role.
 */

router.use(jwtAuth, requireRole('PATIENT'));

// Get patient profile
router.get('/profile', async (req, res, next) => {
  try {
    const profile = await patientService.getProfile(req.user.id);
    res.json({ success: true, data: profile });
  } catch (err) { next(err); }
});

// Update patient profile
router.put('/profile', async (req, res, next) => {
  try {
    const profile = await patientService.updateProfile(req.user.id, req.body);
    res.json({ success: true, data: profile });
  } catch (err) { next(err); }
});

// Get matches
router.get('/matches', async (req, res, next) => {
  try {
    const matches = await patientService.getMatches(req.user.id);
    res.json({ success: true, data: matches });
  } catch (err) { next(err); }
});

// Get recovery journal
router.get('/journal', async (req, res, next) => {
  try {
    const journal = await patientService.getJournal(req.user.id, parseInt(req.query.limit) || 30);
    res.json({ success: true, data: journal });
  } catch (err) { next(err); }
});

// Add journal entry
router.post('/journal', async (req, res, next) => {
  try {
    const entry = await patientService.addJournalEntry(req.user.id, req.body);
    res.status(201).json({ success: true, data: entry });
  } catch (err) { next(err); }
});

// Update medications
router.put('/medications', async (req, res, next) => {
  try {
    const { medications } = req.body;
    if (!Array.isArray(medications)) {
      return res.status(400).json({ error: true, message: 'medications must be an array' });
    }
    const result = await patientService.updateMedications(req.user.id, medications);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

module.exports = router;

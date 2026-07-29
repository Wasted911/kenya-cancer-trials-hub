const { Router } = require('express');
const exportController = require('../controllers/export.controller');

const router = Router();

/**
 * Export routes — /api/v1/export
 */

router.post('/excel', exportController.exportExcel);
router.post('/csv', exportController.exportCsv);

module.exports = router;

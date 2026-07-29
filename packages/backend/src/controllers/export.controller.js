const exportService = require('../services/export.service');

/**
 * Export controller — handles Excel and CSV download requests.
 */

/**
 * POST /api/v1/export/excel — generate and download Excel file.
 */
async function exportExcel(req, res, next) {
  try {
    const buffer = await exportService.generateExcel(req.body || {});
    const date = new Date().toISOString().split('T')[0];

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=cancer_trials_kenya_${date}.xlsx`);
    res.send(buffer);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/export/csv — generate and download CSV file.
 */
async function exportCsv(req, res, next) {
  try {
    const csv = await exportService.generateCsv();
    const date = new Date().toISOString().split('T')[0];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=cancer_trials_kenya_${date}.csv`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
}

module.exports = { exportExcel, exportCsv };

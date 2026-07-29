const XLSX = require('xlsx');
const { query } = require('../db');
const analyticsService = require('./analytics.service');

/**
 * Export service — generates Excel and CSV files for download.
 */

/**
 * Generate an Excel workbook with four sheets.
 * @param {object} filters - Optional filter parameters
 * @returns {Promise<Buffer>} - Excel file as a Buffer
 */
async function generateExcel(filters = {}) {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Summary
  const summary = await analyticsService.getSummary();
  const statusDist = await analyticsService.getStatusDistribution();
  const phases = await analyticsService.getPhases();
  const topConditions = await analyticsService.getConditions();
  const topSponsors = await analyticsService.getSponsors();

  const summaryData = [
    ['Kenya Cancer Trials Hub — Export Summary'],
    ['Generated', new Date().toISOString()],
    [],
    ['Metric', 'Value'],
    ['Total Trials', summary.total],
    ['Recruiting', summary.recruiting],
    ['Completed', summary.completed],
    ['Active (Not Recruiting)', summary.activeNotRecruiting],
    ['Unique Sponsors', summary.uniqueSponsors],
    ['Unique Conditions', summary.uniqueConditions],
    [],
    ['Status Distribution'],
    ['Status', 'Count'],
    ...statusDist.data.map((s) => [s.status, s.count]),
    [],
    ['Phase Distribution'],
    ['Phase', 'Count'],
    ...phases.data.map((p) => [p.phase, p.count]),
  ];

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');

  // Sheet 2: All Trials
  const trialsResult = await query(`
    SELECT t.nct_id, t.title, t.status, array_to_string(t.phases, ', ') as phases,
           t.enrollment, t.start_date, t.end_date, t.study_type, t.sponsor_name,
           t.description,
           (SELECT string_agg(c.condition_name, '; ')
            FROM conditions c WHERE c.nct_id = t.nct_id) as conditions,
           (SELECT string_agg(l.facility || ' (' || COALESCE(l.city, '') || ')', '; ')
            FROM locations l WHERE l.nct_id = t.nct_id) as locations,
           t.eligibility
    FROM trials t
    ORDER BY t.start_date DESC NULLS LAST
  `);

  const trialsHeaders = [
    'NCT ID', 'Title', 'Status', 'Phases', 'Enrollment', 'Start Date',
    'End Date', 'Study Type', 'Sponsor', 'Conditions', 'Locations',
    'Description', 'Eligibility'
  ];

  const trialsData = [
    trialsHeaders,
    ...trialsResult.rows.map((r) => [
      r.nct_id, r.title, r.status, r.phases, r.enrollment, r.start_date,
      r.end_date, r.study_type, r.sponsor_name, r.conditions, r.locations,
      r.description, r.eligibility
    ]),
  ];

  const trialsSheet = XLSX.utils.aoa_to_sheet(trialsData);
  XLSX.utils.book_append_sheet(wb, trialsSheet, 'All Trials');

  // Sheet 3: Conditions
  const condData = [
    ['Condition', 'Trial Count'],
    ...topConditions.data.map((c) => [c.condition, c.count]),
  ];
  const condSheet = XLSX.utils.aoa_to_sheet(condData);
  XLSX.utils.book_append_sheet(wb, condSheet, 'Conditions');

  // Sheet 4: Sponsors
  const sponsorData = [
    ['Sponsor', 'Trial Count'],
    ...topSponsors.data.map((s) => [s.sponsor, s.count]),
  ];
  const sponsorSheet = XLSX.utils.aoa_to_sheet(sponsorData);
  XLSX.utils.book_append_sheet(wb, sponsorSheet, 'Sponsors');

  // Generate buffer
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

/**
 * Generate a CSV string of all trials.
 * Includes BOM prefix for Excel UTF-8 compatibility.
 * @returns {Promise<string>}
 */
async function generateCsv() {
  const trialsResult = await query(`
    SELECT t.nct_id, t.title, t.status, array_to_string(t.phases, ', ') as phases,
           t.enrollment, t.start_date, t.end_date, t.study_type, t.sponsor_name,
           (SELECT string_agg(c.condition_name, '; ')
            FROM conditions c WHERE c.nct_id = t.nct_id) as conditions,
           (SELECT string_agg(l.facility || ' (' || COALESCE(l.city, '') || ')', '; ')
            FROM locations l WHERE l.nct_id = t.nct_id) as locations,
           t.description, t.eligibility
    FROM trials t
    ORDER BY t.start_date DESC NULLS LAST
  `);

  const ws = XLSX.utils.json_to_sheet(trialsResult.rows);
  const csv = XLSX.utils.sheet_to_csv(ws);

  // Add BOM for Excel Windows compatibility
  return '\uFEFF' + csv;
}

module.exports = { generateExcel, generateCsv };

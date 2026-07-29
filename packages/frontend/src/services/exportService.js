import api from './api';
import * as XLSX from 'xlsx';

/**
 * Export service — client-side Excel/CSV generation and server-side download triggers.
 */

/**
 * Download Excel from the server.
 */
export async function downloadExcel() {
  const response = await api.post('/export/excel', {}, { responseType: 'blob' });
  const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  downloadBlob(blob, `cancer_trials_kenya_${getDateStr()}.xlsx`);
}

/**
 * Download CSV from the server.
 */
export async function downloadCsv() {
  const response = await api.post('/export/csv', {}, { responseType: 'blob' });
  const blob = new Blob([response], { type: 'text/csv;charset=utf-8' });
  downloadBlob(blob, `cancer_trials_kenya_${getDateStr()}.csv`);
}

/**
 * Client-side Excel export from data array.
 * @param {object[]} trials - Array of trial objects
 * @param {object} [summary] - Summary KPI data
 */
export function exportTrialsToExcel(trials, summary = null) {
  const wb = XLSX.utils.book_new();

  // Trials sheet
  const trialsData = trials.map((t) => ({
    'NCT ID': t.nctId,
    'Title': t.title,
    'Status': t.status,
    'Phases': Array.isArray(t.phases) ? t.phases.join(', ') : t.phases,
    'Enrollment': t.enrollment,
    'Start Date': t.startDate,
    'End Date': t.endDate,
    'Sponsor': t.sponsorName,
    'Conditions': Array.isArray(t.conditions) ? t.conditions.join('; ') : t.conditions,
    'Study Type': t.studyType,
  }));

  const trialsSheet = XLSX.utils.json_to_sheet(trialsData);
  XLSX.utils.book_append_sheet(wb, trialsSheet, 'Trials');

  XLSX.writeFile(wb, `cancer_trials_kenya_${getDateStr()}.xlsx`);
}

function getDateStr() {
  return new Date().toISOString().split('T')[0];
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

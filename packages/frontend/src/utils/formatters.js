import { STATUS_LABELS, PHASE_LABELS } from './constants';

/**
 * Format a status string to a human-readable label.
 * @param {string} status
 * @returns {string}
 */
export function formatStatus(status) {
  return STATUS_LABELS[status] || status?.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Unknown';
}

/**
 * Format a phase string to a human-readable label.
 * @param {string} phase
 * @returns {string}
 */
export function formatPhase(phase) {
  return PHASE_LABELS[phase] || phase || 'N/A';
}

/**
 * Format phases array to a comma-separated string.
 * @param {string[]} phases
 * @returns {string}
 */
export function formatPhases(phases) {
  if (!phases || phases.length === 0) return 'N/A';
  return phases.map(formatPhase).join(', ');
}

/**
 * Format a date string (e.g. "2023-04-15" or "2023-04") to display format.
 * @param {string} dateStr
 * @returns {string}
 */
export function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  try {
    if (dateStr.length <= 7) return dateStr; // "2023-04" format
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

/**
 * Format a number with comma separators.
 * @param {number} num
 * @returns {string}
 */
export function formatNumber(num) {
  if (num == null) return 'N/A';
  return num.toLocaleString();
}

/**
 * Truncate a string to maxLength with ellipsis.
 * @param {string} str
 * @param {number} maxLength
 * @returns {string}
 */
export function truncate(str, maxLength = 35) {
  if (!str) return '';
  return str.length > maxLength ? str.substring(0, maxLength) + '…' : str;
}

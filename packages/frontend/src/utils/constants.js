/**
 * Status constants and colour map used throughout the frontend.
 */

export const STATUS_CONSTANTS = {
  RECRUITING: 'RECRUITING',
  COMPLETED: 'COMPLETED',
  NOT_YET_RECRUITING: 'NOT_YET_RECRUITING',
  ACTIVE_NOT_RECRUITING: 'ACTIVE_NOT_RECRUITING',
  TERMINATED: 'TERMINATED',
  SUSPENDED: 'SUSPENDED',
  WITHDRAWN: 'WITHDRAWN',
  ENROLLING_BY_INVITATION: 'ENROLLING_BY_INVITATION',
};

export const STATUS_COLOR_MAP = {
  RECRUITING: '#1D9E75',
  COMPLETED: '#378ADD',
  NOT_YET_RECRUITING: '#BA7517',
  ACTIVE_NOT_RECRUITING: '#639922',
  TERMINATED: '#D85A30',
  SUSPENDED: '#E24B4A',
  WITHDRAWN: '#888780',
  ENROLLING_BY_INVITATION: '#7F77DD',
};

export const STATUS_LABELS = {
  RECRUITING: 'Recruiting',
  COMPLETED: 'Completed',
  NOT_YET_RECRUITING: 'Not Yet Recruiting',
  ACTIVE_NOT_RECRUITING: 'Active, Not Recruiting',
  TERMINATED: 'Terminated',
  SUSPENDED: 'Suspended',
  WITHDRAWN: 'Withdrawn',
  ENROLLING_BY_INVITATION: 'Enrolling by Invitation',
};

export const PHASE_LABELS = {
  EARLY_PHASE1: 'Early Phase 1',
  PHASE1: 'Phase 1',
  PHASE2: 'Phase 2',
  PHASE3: 'Phase 3',
  PHASE4: 'Phase 4',
  NA: 'N/A',
};

export const PHASE_COLORS = {
  EARLY_PHASE1: '#7F77DD',
  PHASE1: '#BA7517',
  PHASE2: '#1D9E75',
  PHASE3: '#378ADD',
  PHASE4: '#639922',
  NA: '#888780',
};

/** KNH (Kenyatta National Hospital) coordinates */
export const KNH_COORDS = { lat: -1.3006, lng: 36.8069 };

/** API base URL */
export const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

/** Map tile URL (CartoDB Dark Matter) */
export const MAP_TILE_URL = import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

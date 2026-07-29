import api from './api';

/**
 * Analytics API client — fetches aggregate metrics from the backend.
 */

export async function fetchSummary() {
  return api.get('/analytics/summary');
}

export async function fetchConditions() {
  return api.get('/analytics/conditions');
}

export async function fetchPhases() {
  return api.get('/analytics/phases');
}

export async function fetchSponsors() {
  return api.get('/analytics/sponsors');
}

export async function fetchTimeline() {
  return api.get('/analytics/timeline');
}

export async function fetchLocations() {
  return api.get('/analytics/locations');
}

export async function fetchStatusDistribution() {
  return api.get('/analytics/status');
}

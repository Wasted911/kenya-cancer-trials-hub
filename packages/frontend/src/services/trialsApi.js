import api from './api';

/**
 * Trials API client — fetches trial data from the backend.
 */

export async function fetchTrials(params = {}) {
  return api.get('/trials', { params });
}

export async function fetchTrialById(nctId) {
  return api.get(`/trials/${nctId}`);
}

export async function searchTrials(q, params = {}) {
  return api.get('/trials/search', { params: { q, ...params } });
}

import { useState, useEffect } from 'react';
import * as analyticsApi from '../services/analyticsApi';
import { fetchTrialsFromCtGov, computeAnalytics, checkBackend } from '../services/ctgovDirect';

/**
 * Hook to fetch all analytics data for the dashboard.
 * Falls back to direct ClinicalTrials.gov API fetch when the backend is unavailable.
 */
export function useAnalytics() {
  const [data, setData] = useState({
    summary: null,
    conditions: null,
    phases: null,
    sponsors: null,
    timeline: null,
    locations: null,
    statusDistribution: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    loadAnalytics()
      .then(setData)
      .catch((err) => setError(err.message || 'Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  return { ...data, loading, error };
}

async function loadAnalytics() {
  const backendUp = await checkBackend();

  if (backendUp) {
    // Use the backend API
    const [summary, conditions, phases, sponsors, timeline, locations, statusDistribution] =
      await Promise.all([
        analyticsApi.fetchSummary(),
        analyticsApi.fetchConditions(),
        analyticsApi.fetchPhases(),
        analyticsApi.fetchSponsors(),
        analyticsApi.fetchTimeline(),
        analyticsApi.fetchLocations(),
        analyticsApi.fetchStatusDistribution(),
      ]);
    return { summary, conditions, phases, sponsors, timeline, locations, statusDistribution };
  }

  // Fallback: fetch directly from ClinicalTrials.gov
  const trials = await fetchTrialsFromCtGov();
  return computeAnalytics(trials);
}

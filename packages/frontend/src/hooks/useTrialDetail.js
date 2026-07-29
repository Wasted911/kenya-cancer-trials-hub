import { useState, useEffect } from 'react';
import { fetchTrialById } from '../services/trialsApi';

/**
 * Hook to fetch a single trial by NCT ID.
 */
export function useTrialDetail(nctId) {
  const [trial, setTrial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!nctId) return;

    setLoading(true);
    setError(null);

    fetchTrialById(nctId)
      .then(setTrial)
      .catch((err) => setError(err.message || 'Failed to load trial'))
      .finally(() => setLoading(false));
  }, [nctId]);

  return { trial, loading, error };
}

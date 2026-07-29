import { useState, useEffect } from 'react';
import api from '../services/api';

export function useTrialDetail(nctId) {
  const [trial,   setTrial]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    if (!nctId) return;
    setLoading(true);
    api.get(`/trials/${nctId}`)
      .then(res  => setTrial(res.data))
      .catch(err => setError(err.message))
      .finally(()  => setLoading(false));
  }, [nctId]);

  return { trial, loading, error };
}

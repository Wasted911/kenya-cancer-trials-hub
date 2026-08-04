import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export function useTrials(filters = {}) {
  const [trials,  setTrials]  = useState([]);
  const [total,   setTotal]   = useState(0);
  const [pages,   setPages]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetchTrials = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== '' && v != null)
      );
      const result = await api.get('/trials', { params });
      const body = result.data;
      setTrials(body.data || []);
      setTotal(body.total || 0);
      setPages(body.totalPages || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => { fetchTrials(); }, [fetchTrials]);

  return { trials, total, pages, loading, error, refetch: fetchTrials };
}

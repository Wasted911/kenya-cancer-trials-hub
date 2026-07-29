import { useState, useEffect } from 'react';
import api from '../services/api';

export function useLocations() {
  const [locations, setLocations] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);

  useEffect(() => {
    api.get('/locations')
      .then(res  => { setLocations(res.data || []); })
      .catch(err => { setError(err.message); })
      .finally(()  => setLoading(false));
  }, []);

  return { locations, loading, error };
}

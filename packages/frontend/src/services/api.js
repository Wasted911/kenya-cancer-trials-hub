import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kcth_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  res  => res,
  err  => {
    const message = err.response?.data?.message || err.message || 'Network error';
    console.error(`[API] ${err.config?.url} → ${message}`);
    return Promise.reject(err);
  }
);

export default api;


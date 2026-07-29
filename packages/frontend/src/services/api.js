import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  res  => res.data,
  err  => {
    const message = err.response?.data?.message || err.message || 'Network error';
    console.error(`[API] ${err.config?.url} → ${message}`);
    return Promise.reject(new Error(message));
  }
);

export default api;

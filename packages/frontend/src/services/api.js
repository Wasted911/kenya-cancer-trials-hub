import axios from 'axios';
import { API_BASE } from '../utils/constants';

/**
 * Axios instance configured for the backend API.
 * Uses the Vite proxy in development.
 */
const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor — extract data or throw structured error
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Network error';
    const statusCode = error.response?.status || 500;
    return Promise.reject({ message, statusCode });
  }
);

export default api;

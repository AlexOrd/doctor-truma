import axios from 'axios';

// Single axios instance used by every page.
// All requests go through the same nginx → backend route under /api.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Attaches the JWT to every outgoing request when present in localStorage.
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('truma_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Centralised 401 handling — drop the token and redirect to login.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('truma_token');
      localStorage.removeItem('truma_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

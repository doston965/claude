import axios from 'axios';

/**
 * Shared Axios instance.
 *
 * - baseURL comes from VITE_API_URL.
 * - A request interceptor injects the JWT from localStorage on every call so
 *   tokens survive page reloads even before AuthContext re-sets the header.
 * - A response interceptor handles 401 globally by clearing the token and
 *   bouncing the user to /login.
 */

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Request interceptor — attach bearer token if present.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — global 401 handling.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      // Avoid redirect loops if we are already on the login page.
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

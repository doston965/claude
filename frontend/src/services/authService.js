import api from './api';

/**
 * Auth API calls. Each returns the Axios response; callers read `.data`.
 */
export const authService = {
  /** POST /auth/login -> { success, data: { token, user } } */
  login: (credentials) => api.post('/auth/login', credentials),

  /** GET /auth/me -> { success, data: user } */
  getMe: () => api.get('/auth/me'),
};

import api from './api';

/**
 * Doctor API calls. The `params` object is serialized to a query string by
 * Axios (e.g. { search, dept }).
 */
export const doctorService = {
  getAll: (params) => api.get('/doctors', { params }),
  getById: (id) => api.get(`/doctors/${id}`),
  create: (data) => api.post('/doctors', data),
  update: (id, data) => api.put(`/doctors/${id}`, data),
  delete: (id) => api.delete(`/doctors/${id}`),
};

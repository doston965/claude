import api from './api';

/**
 * Patient API calls.  Supports query params { search, doctor_id }.
 */
export const patientService = {
  getAll: (params) => api.get('/patients', { params }),
  getById: (id) => api.get(`/patients/${id}`),
  getProfile: (id) => api.get(`/patients/${id}/profile`),
  create: (data) => api.post('/patients', data),
  update: (id, data) => api.put(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`),
};

import api from './api';

/**
 * Illness API calls.  Supports query params { patient_id, severity, search }.
 */
export const illnessService = {
  getAll: (params) => api.get('/illnesses', { params }),
  getById: (id) => api.get(`/illnesses/${id}`),
  create: (data) => api.post('/illnesses', data),
  update: (id, data) => api.put(`/illnesses/${id}`, data),
  delete: (id) => api.delete(`/illnesses/${id}`),
};

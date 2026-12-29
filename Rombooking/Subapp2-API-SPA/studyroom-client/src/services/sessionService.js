import { api } from './apiClient.js';

export const sessionService = {
  /** filters: { search, building, roomId, date, onlyAvailable, includeFinished } */
  getAll: (filters) => api.get('/api/sessions', filters),
  getUpcoming: (count = 4) => api.get('/api/sessions/upcoming', { count }),
  getById: (id) => api.get(`/api/sessions/${id}`),
  create: (data) => api.post('/api/sessions', data),
  update: (id, data) => api.put(`/api/sessions/${id}`, data),
  remove: (id) => api.delete(`/api/sessions/${id}`),
  join: (id) => api.post(`/api/sessions/${id}/join`),
  leave: (id) => api.post(`/api/sessions/${id}/leave`),
};

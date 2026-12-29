import { api } from './apiClient.js';

export const roomService = {
  getAll: () => api.get('/api/rooms'),
  getById: (id) => api.get(`/api/rooms/${id}`),
  create: (data) => api.post('/api/rooms', data),
  update: (id, data) => api.put(`/api/rooms/${id}`, data),
  remove: (id) => api.delete(`/api/rooms/${id}`),
};

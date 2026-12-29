import { api } from './apiClient.js';

export const messageService = {
  create: (sessionId, content) => api.post(`/api/sessions/${sessionId}/messages`, { content }),
  update: (id, content) => api.put(`/api/messages/${id}`, { content }),
  remove: (id) => api.delete(`/api/messages/${id}`),
};

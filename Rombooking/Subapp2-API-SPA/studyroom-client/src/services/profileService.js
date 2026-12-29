import { api } from './apiClient.js';

export const profileService = {
  get: () => api.get('/api/profile'),
  update: (data) => api.put('/api/profile', data),
};

import api from './axios';

export const settingsApi = {
  list: (params) => api.get('/settings', { params }),
  get: (id) => api.get(`/settings/${id}`),
  create: (data) => api.post('/settings', data),
  update: (id, data) => api.put(`/settings/${id}`, data),
  remove: (id) => api.delete(`/settings/${id}`),
};

export default settingsApi;

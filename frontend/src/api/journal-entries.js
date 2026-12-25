import api from './axios';

export const journalApi = {
  list: (params) => api.get('/journal-entries', { params }),
  get: (id) => api.get(`/journal-entries/${id}`),
  create: (data) => api.post('/journal-entries', data),
  update: (id, data) => api.put(`/journal-entries/${id}`, data),
  remove: (id) => api.delete(`/journal-entries/${id}`),
};

export default journalApi;

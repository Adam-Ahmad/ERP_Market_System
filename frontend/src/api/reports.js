import api from './axios';

export const reportsApi = {
  dashboard: (params) => api.get('/reports/dashboard', { params }),
  sales: (params) => api.get('/reports/sales', { params }),
  finance: (params) => api.get('/reports/finance', { params }),
};

export default reportsApi;

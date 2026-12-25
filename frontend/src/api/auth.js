import api from './axios';

export const loginApi = (data) => api.post('/auth/login', data);
export const meApi = () => api.get('/auth/me');
export const registerApi = (data) => api.post('/auth/register', data);

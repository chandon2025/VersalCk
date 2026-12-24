import api from './api';
export const login = (d) => api.post('/auth/login', d);
export const register = (d) => api.post('/auth/register', d);
export const me = () => api.get('/auth/me');
export const logout = () => api.post('/auth/logout');
export const updateProfile = (d) => api.put('/users/profile', d);

import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL, timeout: 15000 });
api.interceptors.request.use((c) => {
  const token = localStorage.getItem('token');
  if (token) c.headers.Authorization = `Bearer ${token}`;
  // the backend rejects empty query values, so drop them
  if (c.params) c.params = Object.fromEntries(Object.entries(c.params).filter(([, v]) => v !== ''));
  return c;
});
api.interceptors.response.use((r) => r.data, (e) => {
  if (e.response?.status === 401 && !/\/auth\/(login|register)/.test(e.config.url)) {
    localStorage.removeItem('token');
    location.assign('/login');
  }
  return Promise.reject(new Error(e.response?.data?.message || 'Cannot reach the server'));
});
export default api;

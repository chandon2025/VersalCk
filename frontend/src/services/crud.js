import api from './api';
export default (path) => ({
  list: (params) => api.get(path, { params }),
  save: (data, id) => (id ? api.put(`${path}/${id}`, data) : api.post(path, data)),
  remove: (id) => api.delete(`${path}/${id}`),
});

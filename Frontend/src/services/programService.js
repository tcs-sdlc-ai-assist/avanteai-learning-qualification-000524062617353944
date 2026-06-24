import api from './api';

export const getPrograms = () => api.get('/api/v1/programs');

export const getProgram = (id) => api.get(`/api/v1/programs/${id}`);

export const createProgram = (data) => api.post('/api/v1/programs', data);

export const updateProgram = (id, data) =>
  api.put(`/api/v1/programs/${id}`, data);

export const deleteProgram = (id) => api.delete(`/api/v1/programs/${id}`);

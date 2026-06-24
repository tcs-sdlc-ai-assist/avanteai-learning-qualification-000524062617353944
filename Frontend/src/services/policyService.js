import api from './api';

export const getPolicies = (programId) =>
  api.get('/api/v1/policies', { params: { programId } });

export const createPolicy = (data) => api.post('/api/v1/policies', data);

export const updatePolicy = (id, data) =>
  api.put(`/api/v1/policies/${id}`, data);

export const deletePolicy = (id) => api.delete(`/api/v1/policies/${id}`);

export const getPolicyVersions = (id) =>
  api.get(`/api/v1/policies/${id}/versions`);

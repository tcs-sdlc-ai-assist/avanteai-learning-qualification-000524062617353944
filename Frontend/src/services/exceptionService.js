import api from './api';

export const getExceptionQueue = (params) =>
  api.get('/api/v1/exceptions', { params });

export const approveException = (id) =>
  api.post(`/api/v1/exceptions/${id}/approve`);

export const overrideException = (id, justification) =>
  api.post(`/api/v1/exceptions/${id}/override`, {
    justificationText: justification,
  });

export const rejectException = (id) =>
  api.post(`/api/v1/exceptions/${id}/reject`);

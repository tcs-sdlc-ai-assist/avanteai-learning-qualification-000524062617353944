import api from './api';

export const exportData = (filters) =>
  api.post('/api/v1/export', filters, { responseType: 'blob' });

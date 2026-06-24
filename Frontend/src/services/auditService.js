import api from './api';

export const getAuditLogs = (params) =>
  api.get('/api/v1/auditlogs', { params });

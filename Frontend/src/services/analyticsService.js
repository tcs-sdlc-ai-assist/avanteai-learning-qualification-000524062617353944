import api from './api';

export const getComplianceStats = () =>
  api.get('/api/v1/analytics/compliance');

export const getExceptionPatterns = () =>
  api.get('/api/v1/analytics/exceptions');

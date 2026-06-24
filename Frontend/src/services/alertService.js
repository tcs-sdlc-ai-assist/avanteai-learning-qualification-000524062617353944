import api from './api';

export const getUnreadAlerts = () => api.get('/api/v1/alerts');

export const markAlertRead = (id) => api.post(`/api/v1/alerts/${id}/read`);

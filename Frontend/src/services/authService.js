import api from './api';

export const login = (email, password) =>
  api.post('/api/v1/auth/login', { email, password });

export const register = (name, email, password, role) =>
  api.post('/api/v1/auth/register', { name, email, password, role });

import api from './api';

export const uploadEvidence = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/api/v1/evidence/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const getPreview = (uploadId) =>
  api.get(`/api/v1/evidence/preview/${uploadId}`);

export const validateEvidence = (uploadId) =>
  api.post(`/api/v1/evidence/validate/${uploadId}`);

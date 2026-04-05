import api from './axios';

export const scanCards = (formData) =>
  api.post('/api/scan', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 120000, // 2 min — AI can be slow
  });

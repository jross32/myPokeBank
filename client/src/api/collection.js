import api from './axios';

export const getCollection = (params) => api.get('/api/collection', { params });
export const addToCollection = (data) => api.post('/api/collection', data);
export const updateCollectionItem = (id, data) => api.put(`/api/collection/${id}`, data);
export const removeFromCollection = (id) => api.delete(`/api/collection/${id}`);

import api from './axios';

export const getInventory = (params) => api.get('/api/inventory', { params });
export const addInventory = (formData) => api.post('/api/inventory', formData);
export const updateInventory = (id, formData) => api.put(`/api/inventory/${id}`, formData);
export const deleteInventory = (id) => api.delete(`/api/inventory/${id}`);

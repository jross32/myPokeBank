import api from './axios';

export const getListings = (params) => api.get('/api/listings', { params });
export const getMyListings = () => api.get('/api/listings/my');
export const getListing = (id) => api.get(`/api/listings/${id}`);
export const createListing = (formData) => api.post('/api/listings', formData);
export const updateListing = (id, formData) => api.put(`/api/listings/${id}`, formData);
export const deleteListing = (id) => api.delete(`/api/listings/${id}`);
export const markSold = (id, soldPrice) => api.post(`/api/listings/${id}/sold`, { soldPrice });

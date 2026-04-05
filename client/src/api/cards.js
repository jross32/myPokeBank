import api from './axios';

export const searchCards = (q, setId) => api.get('/api/cards/search', { params: { q, setId } });
export const getCard = (id) => api.get(`/api/cards/${id}`);
export const refreshPrice = (id) => api.post(`/api/cards/${id}/refresh-price`);

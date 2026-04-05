import api from './axios';

export const getSets = () => api.get('/api/sets');
export const getSet = (id) => api.get(`/api/sets/${id}`);
export const syncSets = () => api.post('/api/sets/sync');

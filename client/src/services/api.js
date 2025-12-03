import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// Trades API
export const tradesApi = {
    getStatistics: () => api.get('/trades/statistics'),
    getAll: (status = null) => {
        const params = status ? { status } : {};
        return api.get('/trades', { params });
    },
    getById: (id) => api.get(`/trades/${id}`),
    create: (trade) => api.post('/trades', trade),
    update: (id, trade) => api.put(`/trades/${id}`, trade),
    delete: (id) => api.delete(`/trades/${id}`),
    migrate: (id, targetSystem, user = 'System') =>
        api.post(`/trades/${id}/migrate`, { targetSystem, user }),
};

// Migrations API
export const migrationsApi = {
    getAllEvents: () => api.get('/migrations/events'),
    getEventsByTradeId: (tradeId) => api.get(`/migrations/events/${tradeId}`),
    getAllMappings: () => api.get('/migrations/mappings'),
    createMapping: (mapping) => api.post('/migrations/mappings', mapping),
    updateMapping: (id, mapping) => api.put(`/migrations/mappings/${id}`, mapping),
    deleteMapping: (id) => api.delete(`/migrations/mappings/${id}`),
};

export default api;

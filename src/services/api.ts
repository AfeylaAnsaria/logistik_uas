import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});
// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);
// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth data on 401
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (name: string, email: string, password: string) =>
    api.post('/auth/register', { name, email, password }),
};
// Customers API
export const customerAPI = {
  getAll: () => api.get('/customers'),
  getById: (id: number) => api.get(`/customers/${id}`),
  create: (data: any) => api.post('/customers', data),
  update: (id: number, data: any) => api.put(`/customers/${id}`, data),
  delete: (id: number) => api.delete(`/customers/${id}`)
};
// Couriers API
export const courierAPI = {
  getAll: () => api.get('/couriers'),
  getById: (id: number) => api.get(`/couriers/${id}`),
  create: (data: any) => api.post('/couriers', data),
  update: (id: number, data: any) => api.put(`/couriers/${id}`, data),
  delete: (id: number) => api.delete(`/couriers/${id}`)
};
// Shipments API
export const shipmentAPI = {
  getAll: () => api.get('/shipments'),
  getByTracking: (tracking: string) => api.get(`/shipments/${tracking}`),
  getDashboard: () => api.get('/shipments/dashboard'),
  getMetrics: () => api.get('/shipments/metrics'),
  create: (data: any) => api.post('/shipments', data),
  assignCourier: (id: number, courierId: number) =>
    api.put(`/shipments/${id}/assign-courier`, { courier_id: courierId })
};
// Reports API
export const reportAPI = {
  perCourier: () => api.get('/reports/per-courier'),
  perRegion: () => api.get('/reports/per-region'),
  performance: () => api.get('/reports/performance')
};
export default api;

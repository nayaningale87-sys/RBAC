import axios from 'axios';
import { getToken, removeToken } from '../utils/auth';

// RBAC: API service with JWT authentication
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5198/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// RBAC: Add JWT token to requests
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// RBAC: Handle authentication errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      removeToken();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// RBAC: Authentication endpoints
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  getCurrentUser: () => api.get('/auth/me'),
};

// RBAC: Content endpoints
export const contentAPI = {
  getAll: () => api.get('/content'),
  getById: (id) => api.get(`/content/${id}`),
  create: (content) => api.post('/content', content),
  update: (id, content) => api.put(`/content/${id}`, content),
  delete: (id) => api.delete(`/content/${id}`),
};

// RBAC: User management endpoints (Admin only)
export const userManagementAPI = {
  getAll: () => api.get('/usermanagement'),
  getById: (id) => api.get(`/usermanagement/${id}`),
  create: (user) => api.post('/usermanagement', user),
  updateRole: (id, role) => api.put(`/usermanagement/${id}/role`, { role }),
  toggleStatus: (id) => api.put(`/usermanagement/${id}/toggle-status`),
  delete: (id) => api.delete(`/usermanagement/${id}`),
};

export default api;

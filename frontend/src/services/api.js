import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';
export const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5002';

export const resolveAssetUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${SERVER_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jobsphere_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      if (!url.includes('/auth/login') && !url.includes('/auth/admin/login')) {
        localStorage.removeItem('jobsphere_token');
        localStorage.removeItem('jobsphere_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;

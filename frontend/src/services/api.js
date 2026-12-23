import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';
const ASSET_BASE = import.meta.env.VITE_SOCKET_URL || '';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('qk_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'Request timed out. Please try again.'
        : error.message || 'Something went wrong.');
    return Promise.reject({ ...error, userMessage: message });
  }
);

export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  // In Vite dev proxy handles /uploads; in production/custom host prefix ASSET_BASE
  if (import.meta.env.DEV) {
    return url;
  }
  return `${ASSET_BASE}${url}`;
}

export default api;

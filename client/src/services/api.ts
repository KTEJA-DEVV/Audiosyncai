import axios from 'axios';
import { getErrorMessage, isUnauthorizedError, isForbiddenError } from '@/utils/errorHandler';
import config from '@/config';

const api = axios.create({
  baseURL: config.apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: any) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: any) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response: any) => response,
  (error: any) => {
    // Handle unauthorized - clear token and redirect
    if (isUnauthorizedError(error)) {
      localStorage.removeItem('auth_token');
      // Don't redirect if already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }

    // Handle forbidden
    if (isForbiddenError(error)) {
      // Could redirect to home or show error
      console.error('Forbidden:', getErrorMessage(error));
      return Promise.reject(error);
    }

    // Log error for debugging (in development)
    if (import.meta.env.MODE === 'development') {
      console.error('API Error:', {
        message: getErrorMessage(error),
        status: error.response?.status,
        url: error.config?.url,
      });
    }

    return Promise.reject(error);
  }
);

export default api;


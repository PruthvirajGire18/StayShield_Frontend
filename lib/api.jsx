import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach JWT token from localStorage and skip protected calls when unauthenticated
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('stayshield_token');
    const requestUrl = config.url || '';
    const isPublicAuthRoute =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else if (!isPublicAuthRoute) {
      return Promise.reject(new axios.CanceledError('Missing authentication token'));
    }
  }
  return config;
});

// Clear stale auth session and redirect to login on 401 Unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== 'undefined' && error.response?.status === 401) {
      const requestUrl = error.config?.url || '';
      const isAuthAction =
        requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

      if (!isAuthAction) {
        localStorage.removeItem('stayshield_token');
        localStorage.removeItem('stayshield_user');
        if (window.location.pathname !== '/login') {
          window.location.replace('/login');
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;

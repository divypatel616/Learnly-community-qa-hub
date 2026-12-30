import axios from 'axios';

// Use Vite proxy in development, fall back to direct URL
const API = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach token to every request if it exists
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('learnly_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Handle responses and errors globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    // Network error / backend not running
    if (!error.response) {
      console.error('Network error — is the backend server running on port 5000?', error.message);
      error.response = {
        data: {
          success: false,
          message: 'Cannot connect to server. Make sure the backend is running.'
        },
        status: 0
      };
      return Promise.reject(error);
    }

    // Auth errors
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/signup' && currentPath !== '/forgot-password') {
        localStorage.removeItem('learnly_token');
        localStorage.removeItem('learnly_user');
      }
    }

    // Log errors for debugging
    console.error(`API Error [${error.response?.status}]:`, error.response?.data?.message || error.message);

    return Promise.reject(error);
  }
);

export default API;

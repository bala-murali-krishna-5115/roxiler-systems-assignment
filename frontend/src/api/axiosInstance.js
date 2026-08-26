import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

import { handleMockRequest } from './mockAdapter';

const isGitHubPages = typeof window !== 'undefined' && window.location.hostname.includes('github.io');

axiosInstance.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    // Direct to mock adapter if on GitHub Pages
    if (isGitHubPages) {
      config.adapter = async (cfg) => {
        return await handleMockRequest(cfg);
      };
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    // If backend server is unreachable (Network Error or 404 HTML), fallback to mock adapter seamlessly
    if (!error.response || (error.response.status === 404 && typeof error.response.data === 'string')) {
      try {
        return await handleMockRequest(error.config);
      } catch (mockErr) {
        return Promise.reject(mockErr);
      }
    }

    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.hash.includes('login') && !window.location.hash.includes('register')) {
        window.location.hash = '#/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;

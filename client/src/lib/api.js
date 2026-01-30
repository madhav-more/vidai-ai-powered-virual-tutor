import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || 'http://localhost:5050',
});

// Request interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kg_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  console.log(`[API Request]: ${config.method.toUpperCase()} ${config.url}`);
  return config;
});

// Response interceptor for better error visibility
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('[API Error]:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    return Promise.reject(error);
  }
);

export default api;

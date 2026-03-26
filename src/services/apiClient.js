// src/services/api/client.js
import axios from 'axios';
import { buildHeaders } from './apiUtils';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// WIRING: Request Interceptor
apiClient.interceptors.request.use((config) => {
  config.headers = buildHeaders(config.headers);
  return config;
});

// WIRING: Response Interceptor (Handling 401 Unauthorized)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Logic to log out user if token is dead
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default apiClient;
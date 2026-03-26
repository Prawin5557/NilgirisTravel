import axios from "axios";
import { parseApiError, logError } from "../../utils/errorHandler";

/**
 * Nilgiris Travel - Enterprise API Client
 * Wires the entire application's network requests with:
 * 1. Automatic Auth Injection
 * 2. Smart Retries for Server Fluctuation
 * 3. Rate Limit Handling (429)
 * 4. Token Expiry Synchronization
 */

// --- AUTH UTILITIES ---

function clearStoredAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("tokenExpiry");
  localStorage.removeItem("user");
  // Notify other tabs/components that user is logged out
  window.dispatchEvent(new Event("auth:unauthorized"));
}

function isTokenExpired() {
  const expiry = localStorage.getItem("tokenExpiry");
  if (!expiry) return true;
  return Date.now() > Number(expiry);
}

// --- CLIENT INSTANCE ---

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || "/api",
  withCredentials: true,
  timeout: 15000, // Reduced for faster feedback in hill/low-signal areas
  headers: {
    "X-Requested-With": "XMLHttpRequest",
    "Content-Type": "application/json",
  },
});

// --- REQUEST INTERCEPTOR (Wiring outgoing data) ---

apiClient.interceptors.request.use(
  (config) => {
    // 1. CSRF Protection Wiring
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;
    if (csrfToken) config.headers["X-CSRF-Token"] = csrfToken;

    // 2. Bearer Token Wiring
    const token = localStorage.getItem("token");
    if (token) {
      if (isTokenExpired()) {
        clearStoredAuth();
        return Promise.reject(new Error("Security session expired. Please sign in."));
      }
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 3. Traceability
    config.headers["X-Request-ID"] = `nt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    
    return config;
  },
  (error) => {
    logError(error, { context: "Request Error" });
    return Promise.reject(error);
  }
);

// --- RESPONSE INTERCEPTOR (Wiring incoming data) ---

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // A. Handle 401 Unauthorized (Force Logout)
    if (error.response?.status === 401) {
      clearStoredAuth();
      const appError = parseApiError(error);
      logError(appError, { context: "Security Breach/Expiry" });
      return Promise.reject(appError);
    }

    // B. Handle 429 Too Many Requests (Rate Limiting)
    if (error.response?.status === 429 && !originalRequest._retry) {
      originalRequest._retry = true;
      const retryAfter = error.response.headers["retry-after"] || 2;
      toast.warning(`Too many requests. Retrying in ${retryAfter}s...`);
      
      return new Promise((resolve) => {
        setTimeout(() => resolve(apiClient(originalRequest)), retryAfter * 1000);
      });
    }

    // C. Handle 5xx Server Errors (Smart Retries)
    // Only retry GET requests for safety (avoiding double bookings)
    if (error.response?.status >= 500 && originalRequest.method === 'get') {
      originalRequest.__retryCount = originalRequest.__retryCount || 0;

      if (originalRequest.__retryCount < 2) {
        originalRequest.__retryCount += 1;
        const backoff = originalRequest.__retryCount * 1000;
        return new Promise(resolve => setTimeout(() => resolve(apiClient(originalRequest)), backoff));
      }
    }

    // D. Global Error Formatting
    const appError = parseApiError(error);
    logError(appError, { context: "Response Interceptor", url: originalRequest?.url });
    return Promise.reject(appError);
  }
);

export default apiClient;
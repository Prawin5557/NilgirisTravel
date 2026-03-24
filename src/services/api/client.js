import axios from "axios";
import { parseApiError, logError } from "../../utils/errorHandler";

/**
 * Clear all authentication data
 */
function clearStoredAuth() {
  try {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenExpiry");
    localStorage.removeItem("user");
    localStorage.removeItem("refreshToken");
  } catch (error) {
    logError(error, { context: "clearStoredAuth" });
  }
}

/**
 * Notify unauthorized access
 */
function notifyUnauthorized() {
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(
        new CustomEvent("auth:unauthorized", {
          detail: { timestamp: Date.now() },
        })
      );
    } catch (error) {
      logError(error, { context: "notifyUnauthorized" });
    }
  }
}

/**
 * Check if authentication is still valid
 */
function isTokenExpired() {
  const expiry = localStorage.getItem("tokenExpiry");
  if (!expiry) return true;

  const expiryTime = Number(expiry);
  return Date.now() > expiryTime;
}

/**
 * Refresh authentication token (implement if backend supports)
 */
async function refreshToken() {
  try {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) return null;

    // This would call your backend refresh endpoint
    // For now, return null to trigger re-login
    return null;
  } catch (error) {
    logError(error, { context: "refreshToken" });
    return null;
  }
}

// Create API client with enhanced security
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || "/api",
  withCredentials: true,
  timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 30000,
  headers: {
    "X-Requested-With": "XMLHttpRequest",
    "Content-Type": "application/json",
  },
});

/**
 * Request interceptor - Add auth and security headers
 */
apiClient.interceptors.request.use(
  (config) => {
    // Add CSRF token if available
    const csrfToken = document.querySelector(
      'meta[name="csrf-token"]'
    )?.content;
    if (csrfToken) {
      config.headers["X-CSRF-Token"] = csrfToken;
    }

    // Add authorization token
    const token = localStorage.getItem("token");
    if (token) {
      if (isTokenExpired()) {
        clearStoredAuth();
        notifyUnauthorized();
        return Promise.reject(
          new Error("Token expired. Please sign in again.")
        );
      }
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add request ID for tracking
    config.headers["X-Request-ID"] = `${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    return config;
  },
  (error) => {
    logError(error, { context: "requestInterceptor" });
    return Promise.reject(error);
  }
);

/**
 * Response interceptor - Handle auth, errors, and sanitize
 */
apiClient.interceptors.response.use(
  (response) => {
    // Sanitize response data
    if (response.data) {
      const sensitiveFields = ["password", "token", "secret", "apiKey"];
      const hasSensitive = Object.keys(response.data).some((key) =>
        sensitiveFields.some(
          (field) =>
            key.toLowerCase().includes(field.toLowerCase()) ||
            JSON.stringify(response.data[key]).includes(field)
        )
      );

      if (import.meta.env.DEV && hasSensitive) {
        console.warn(
          "Response contains potentially sensitive data",
          response.config.url
        );
      }
    }

    return response;
  },
  async (error) => {
    const config = error.config;

    // Handle 401 - Unauthorized
    if (error.response?.status === 401) {
      clearStoredAuth();
      notifyUnauthorized();

      const appError = parseApiError(error);
      logError(appError, { context: "Unauthorized", url: config?.url });

      return Promise.reject(appError);
    }

    // Handle 403 - Forbidden
    if (error.response?.status === 403) {
      const appError = parseApiError(error);
      logError(appError, { context: "Forbidden", url: config?.url });
      return Promise.reject(appError);
    }

    // Handle 429 - Too Many Requests (Rate Limit)
    if (error.response?.status === 429) {
      const retryAfter = error.response.headers["retry-after"];
      const waitTime = retryAfter ? Number(retryAfter) * 1000 : 60000;

      logError(error, {
        context: "RateLimit",
        waitTime,
        url: config?.url,
      });

      // Retry after wait
      return new Promise((resolve) => {
        setTimeout(() => resolve(apiClient(config)), waitTime);
      });
    }

    // Handle 5xx - Server errors with retry
    if (error.response?.status >= 500 && config && !config.__retryCount) {
      config.__retryCount = 0;
    }

    if (
      config &&
      config.__retryCount !== undefined &&
      config.__retryCount < 2 &&
      error.response?.status >= 500
    ) {
      config.__retryCount += 1;
      const delay = 1000 * (config.__retryCount * config.__retryCount);

      return new Promise((resolve) => {
        setTimeout(() => resolve(apiClient(config)), delay);
      });
    }

    // Parse and log error
    const appError = parseApiError(error);
    logError(appError, { context: "ResponseInterceptor", url: config?.url });

    return Promise.reject(appError);
  }
);

export default apiClient;

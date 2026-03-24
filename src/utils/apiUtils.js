/**
 * API Request/Response Utilities
 * Handles API operations with retry logic and error handling
 */

import { retryWithBackoff, safeExecute, parseApiError } from './errorHandler';

/**
 * Build query parameters for API requests
 */
export function buildQueryParams(params) {
  if (!params || Object.keys(params).length === 0) {
    return '';
  }

  const filtered = Object.entries(params)
    .filter(([, value]) => value !== null && value !== undefined && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');

  return filtered ? `?${filtered}` : '';
}

/**
 * Format API headers with security
 */
export function buildHeaders(options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...options,
  };

  // Add version header for API compatibility
  if (import.meta.env.VITE_API_VERSION) {
    headers['X-API-Version'] = import.meta.env.VITE_API_VERSION;
  }

  // Add client info for debugging
  if (import.meta.env.DEV) {
    headers['X-Client-Version'] = import.meta.env.VITE_APP_VERSION || '1.0.0';
  }

  return headers;
}

/**
 * Sanitize API response data
 */
export function sanitizeResponse(data) {
  if (!data) return null;

  // Remove sensitive fields
  const sensitiveFields = ['password', 'token', 'secret', 'apiKey'];
  
  const sanitize = (obj) => {
    if (typeof obj !== 'object' || obj === null) return obj;
    
    if (Array.isArray(obj)) {
      return obj.map(sanitize);
    }

    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      if (sensitiveFields.some((field) => key.toLowerCase().includes(field.toLowerCase()))) {
        continue;
      }
      sanitized[key] = sanitize(value);
    }
    return sanitized;
  };

  return sanitize(data);
}

/**
 * Handle paginated API responses
 */
export function parsePaginatedResponse(response) {
  return {
    items: response.data || response,
    total: response.total || response.length || 0,
    page: response.page || 1,
    pageSize: response.pageSize || response.data?.length || 0,
    hasMore: response.hasMore || false,
  };
}

/**
 * Cache API responses
 */
class ResponseCache {
  constructor() {
    this.cache = new Map();
    this.timeouts = new Map();
  }

  get(key) {
    return this.cache.get(key);
  }

  set(key, value, ttl = 5 * 60 * 1000) {
    this.cache.set(key, value);

    // Clear existing timeout
    if (this.timeouts.has(key)) {
      clearTimeout(this.timeouts.get(key));
    }

    // Set new timeout
    const timeout = setTimeout(() => {
      this.cache.delete(key);
      this.timeouts.delete(key);
    }, ttl);

    this.timeouts.set(key, timeout);
  }

  clear() {
    this.cache.clear();
    this.timeouts.forEach((timeout) => clearTimeout(timeout));
    this.timeouts.clear();
  }

  has(key) {
    return this.cache.has(key);
  }
}

export const apiCache = new ResponseCache();

/**
 * Make cached API request
 */
export async function cachedRequest(
  key,
  requestFn,
  ttl = 5 * 60 * 1000
) {
  if (apiCache.has(key)) {
    return apiCache.get(key);
  }

  const result = await requestFn();
  apiCache.set(key, result, ttl);
  return result;
}

/**
 * Retry API request
 */
export async function retryRequest(requestFn, maxRetries = 3) {
  return retryWithBackoff(requestFn, maxRetries);
}

/**
 * Safe API request wrapper
 */
export async function safeApiRequest(requestFn) {
  return safeExecute(requestFn, null);
}

/**
 * Batch API requests
 */
export async function batchRequests(requests, ignoreErrors = false) {
  if (ignoreErrors) {
    const results = await Promise.allSettled(requests.map((req) => req()));
    return results.map((result) =>
      result.status === 'fulfilled' ? result.value : null
    );
  }

  return Promise.all(requests.map((req) => req()));
}

export default {
  buildQueryParams,
  buildHeaders,
  sanitizeResponse,
  parsePaginatedResponse,
  apiCache,
  cachedRequest,
  retryRequest,
  safeApiRequest,
  batchRequests,
};

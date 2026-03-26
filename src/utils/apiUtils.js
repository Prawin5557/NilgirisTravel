/**
 * Nilgiris Travel - Master API Utilities
 * Wires the Network Layer with Security, Caching, and Auth logic.
 */

/**
 * 1. DYNAMIC HEADER BUILDER
 * Automatically attaches Auth Tokens and Versioning.
 */
export function buildHeaders(customHeaders = {}) {
  const token = localStorage.getItem("token");
  
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "X-Requested-With": "XMLHttpRequest",
    ...customHeaders,
  };

  // WIRING: Attach Bearer Token if user is logged in
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // App Metadata
  headers["X-Client-Platform"] = "NilgirisTravel-Web";
  headers["X-Client-Version"] = "1.0.4";

  return headers;
}

/**
 * 2. SMART QUERY BUILDER
 * Converts objects to URL strings, cleaning up empty values.
 */
export function buildQueryParams(params) {
  if (!params) return "";
  
  const searchParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.append(key, value);
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

/**
 * 3. RESPONSE CACHE ENGINE
 * Prevents unnecessary API calls to static data (like Hotel Lists).
 */
class ApiCacheEngine {
  constructor() {
    this.cache = new Map();
    this.expires = new Map();
  }

  get(key) {
    if (this.expires.has(key) && Date.now() > this.expires.get(key)) {
      this.delete(key);
      return null;
    }
    return this.cache.get(key);
  }

  set(key, data, ttl = 300000) { // Default 5 mins
    this.cache.set(key, data);
    this.expires.set(key, Date.now() + ttl);
  }

  delete(key) {
    this.cache.delete(key);
    this.expires.delete(key);
  }

  clear() {
    this.cache.clear();
    this.expires.clear();
  }
}

export const apiCache = new ApiCacheEngine();

/**
 * 4. SECURITY SANITIZER
 * Removes sensitive fields from outgoing payloads to prevent leaks.
 */
export function sanitizePayload(data) {
  if (!data || typeof data !== "object") return data;

  const forbidden = ["password", "confirmPassword", "cvv", "otp"];
  const sanitized = { ...data };

  forbidden.forEach(key => {
    if (key in sanitized) delete sanitized[key];
  });

  return sanitized;
}

/**
 * 5. PAGINATION PARSER
 * Standardizes API responses for Catalog components.
 */
export function formatListResponse(response) {
  const data = response?.data || response;
  return {
    items: Array.isArray(data) ? data : (data.items || []),
    meta: {
      total: data.total || data.length || 0,
      page: data.page || 1,
      hasMore: !!data.nextPage
    }
  };
}

export default {
  buildHeaders,
  buildQueryParams,
  apiCache,
  sanitizePayload,
  formatListResponse
};
/**
 * Nilgiris Travel - Advanced Error Management System
 * Provides centralized parsing, logging, and UI feedback wiring.
 */
import { toast } from "sonner";

// 1. Unified Error Class
export class AppError extends Error {
  constructor(message, code = 'UNKNOWN_ERROR', statusCode = 500, details = {}) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * 2. API PARSER WIRING
 * Converts raw Axios/Fetch errors into standardized AppError objects.
 */
export function parseApiError(error) {
  if (error instanceof AppError) return error;

  if (error.response) {
    const { status, data } = error.response;
    const message = data?.message || data?.error || 'Service request failed';
    const code = data?.code || `HTTP_${status}`;

    return new AppError(message, code, status, { 
      url: error.config?.url,
      response: data 
    });
  }

  if (error.message === 'Network Error' || error.code === 'ERR_NETWORK') {
    return new AppError(
      'Cloud connection lost. Please check your internet.',
      'NETWORK_ERROR',
      0
    );
  }

  if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    return new AppError(
      'The server is taking too long to respond. Try again.',
      'TIMEOUT_ERROR',
      408
    );
  }

  return new AppError(
    error.message || 'An unexpected technical glitch occurred',
    'UNKNOWN_ERROR',
    500
  );
}

/**
 * 3. LOG ERROR (FIX: Added named export for client.js)
 * Records error details in console during development.
 */
export function logError(error, context = {}) {
  const parsed = parseApiError(error);
  
  if (import.meta.env.DEV) {
    console.error(`[NILGIRIS-ERROR] Context: ${JSON.stringify(context)}`, {
      message: parsed.message,
      code: parsed.code,
      details: parsed.details,
      timestamp: parsed.timestamp
    });
  }
  
  return parsed;
}

/**
 * 4. UI FEEDBACK WIRING (Toast Notifications)
 */
export function handleUIError(error, customTitle = "Action Failed") {
  const parsed = logError(error);
  
  const isWarning = parsed.statusCode >= 400 && parsed.statusCode < 500;
  
  toast[isWarning ? 'warning' : 'error'](customTitle, {
    description: parsed.message,
    duration: 5000,
    action: parsed.code === 'NETWORK_ERROR' ? {
      label: 'Retry',
      onClick: () => window.location.reload()
    } : null
  });

  return parsed;
}

/**
 * 5. SAFE EXECUTION WIRING
 * Useful for non-critical operations (like analytics or pre-fetching).
 */
export async function safeExecute(operation, context = {}) {
  try {
    return await operation();
  } catch (error) {
    logError(error, context);
    return null;
  }
}

/**
 * 6. RETRY LOGIC (With Backoff)
 */
export async function retryOperation(operation, retries = 3, delay = 1000) {
  try {
    return await operation();
  } catch (error) {
    if (retries <= 0) throw error;
    await new Promise(resolve => setTimeout(resolve, delay));
    return retryOperation(operation, retries - 1, delay * 2);
  }
}

// Global Export Object
export default {
  AppError,
  parseApiError,
  logError,
  handleUIError,
  safeExecute,
  retryOperation
};
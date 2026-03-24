/**
 * Comprehensive Error Handling System
 * Provides structured error handling, logging, and user-friendly messages
 */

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
 * Parse API error responses
 */
export function parseApiError(error) {
  // Axios error with response
  if (error.response) {
    const { status, data } = error.response;
    const message = data?.message || data?.error || 'An error occurred';
    const code = data?.code || `HTTP_${status}`;

    return new AppError(message, code, status, {
      url: error.config?.url,
      method: error.config?.method,
      response: data,
    });
  }

  // Network error
  if (error.message === 'Network Error') {
    return new AppError(
      'Network error. Please check your internet connection.',
      'NETWORK_ERROR',
      0,
      { originalError: error.message }
    );
  }

  // Timeout error
  if (error.code === 'ECONNABORTED') {
    return new AppError(
      'Request timed out. Please try again.',
      'TIMEOUT_ERROR',
      408,
      { originalError: error.message }
    );
  }

  // Generic error
  return new AppError(
    error.message || 'An unexpected error occurred',
    'UNKNOWN_ERROR',
    500,
    { originalError: error }
  );
}

/**
 * User-friendly error messages
 */
export const errorMessages = {
  NETWORK_ERROR: 'Connection error. Please check your internet.',
  TIMEOUT_ERROR: 'Request timed out. Please try again.',
  UNAUTHORIZED: 'Please sign in to continue.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  SERVER_ERROR: 'Server error. Please try again later.',
  DUPLICATE_BOOKING: 'This booking already exists. Please check your bookings.',
  INVALID_CREDENTIALS: 'Email or password is incorrect.',
  EMAIL_EXISTS: 'This email is already registered.',
  BOOKING_CLOSED: 'This booking is no longer available.',
  PAYMENT_FAILED: 'Payment processing failed. Please try again.',
  UNAVAILABLE: 'This service is temporarily unavailable.',
};

/**
 * Get user-friendly error message
 */
export function getUserFriendlyMessage(error) {
  if (error instanceof AppError) {
    return errorMessages[error.code] || error.message;
  }

  const statusCode = error.response?.status;
  switch (statusCode) {
    case 400:
      return errorMessages.VALIDATION_ERROR;
    case 401:
      return errorMessages.UNAUTHORIZED;
    case 403:
      return errorMessages.FORBIDDEN;
    case 404:
      return errorMessages.NOT_FOUND;
    case 409:
      return errorMessages.DUPLICATE_BOOKING;
    case 500:
    case 502:
    case 503:
      return errorMessages.SERVER_ERROR;
    default:
      return errorMessages.UNKNOWN_ERROR;
  }
}

/**
 * Error logger for debugging
 */
export function logError(error, context = {}) {
  const parsedError = parseApiError(error);
  
  if (import.meta.env.DEV) {
    console.error('[ERROR]', {
      code: parsedError.code,
      message: parsedError.message,
      statusCode: parsedError.statusCode,
      context,
      details: parsedError.details,
      timestamp: parsedError.timestamp,
    });
  }

  // You could send this to a logging service like Sentry, LogRocket, etc.
  // sendToLoggingService(parsedError, context);

  return parsedError;
}

/**
 * Validate operation before execution
 */
export async function safeExecute(operation, fallback = null) {
  try {
    return await operation();
  } catch (error) {
    logError(error);
    return fallback;
  }
}

/**
 * Retry logic with exponential backoff
 */
export async function retryWithBackoff(
  operation,
  maxRetries = 3,
  baseDelay = 1000
) {
  let lastError;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}

export default {
  AppError,
  parseApiError,
  getUserFriendlyMessage,
  logError,
  safeExecute,
  retryWithBackoff,
};

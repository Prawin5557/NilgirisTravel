/**
 * Comprehensive Formatting and Helper Utilities
 * Used throughout the application for consistent data presentation
 */

/**
 * Format date to Indian locale
 */
export function formatDateIND(date, includeTime = false) {
  if (!date) return 'TBD';

  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return String(date);

    const options = {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      ...(includeTime && {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
    };

    return d.toLocaleDateString('en-IN', options);
  } catch {
    return String(date);
  }
}

/**
 * Format time 24h to 12h
 */
export function formatTime12h(time24) {
  if (!time24) return 'N/A';

  try {
    const [hours, minutes] = time24.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    return `${String(displayHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
  } catch {
    return time24;
  }
}

/**
 * Calculate duration between two times
 */
export function calculateDuration(startTime, endTime) {
  if (!startTime || !endTime) return 'N/A';

  try {
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);

    let minutes = endH * 60 + endM - (startH * 60 + startM);
    if (minutes < 0) minutes += 24 * 60;

    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours === 0) {
      return `${mins} min`;
    }
    if (mins === 0) {
      return `${hours} hr`;
    }
    return `${hours} hr ${mins} min`;
  } catch {
    return 'N/A';
  }
}

/**
 * Format currency (Indian Rupees)
 */
export function formatCurrency(amount, decimals = 0) {
  if (amount === null || amount === undefined) return '₹0';

  try {
    const num = Number(amount);
    if (isNaN(num)) return '₹0';

    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num);
  } catch {
    return `₹${amount}`;
  }
}

/**
 * Format discount percentage
 */
export function formatDiscount(original, discounted) {
  if (!original || !discounted) return 0;

  try {
    const discount = Math.round(((original - discounted) / original) * 100);
    return Math.max(0, Math.min(100, discount));
  } catch {
    return 0;
  }
}

/**
 * Format rating with stars
 */
export function formatRating(rating, maxRating = 5) {
  if (!rating || typeof rating !== 'number') return '0/5';

  const normalized = Math.min(Math.max(Number(rating), 0), maxRating);
  return `${normalized.toFixed(1)}/${maxRating}`;
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text, maxLength = 50) {
  if (!text || typeof text !== 'string') return '';

  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
}

/**
 * Capitalize first letter of each word
 */
export function capitalize(text) {
  if (!text || typeof text !== 'string') return '';

  return text
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Create search-friendly slug
 */
export function slugify(text) {
  if (!text) return '';

  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]/g, '')
    .replace(/\-\-+/g, '-');
}

/**
 * Generate random ID
 */
export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create record with timestamps
 */
export function createRecord(data = {}) {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    ...data,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Update record
 */
export function updateRecord(record, updates = {}) {
  return {
    ...record,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Format file size
 */
export function formatFileSize(bytes) {
  if (!bytes) return '0 B';

  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
}

/**
 * Delay execution
 */
export function delay(ms = 1000) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Debounce function
 */
export function debounce(fn, delayMs = 300) {
  let timeoutId;

  return function debounced(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delayMs);
  };
}

/**
 * Throttle function
 */
export function throttle(fn, limitMs = 300) {
  let inThrottle;

  return function throttled(...args) {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limitMs);
    }
  };
}

/**
 * Deep clone object
 */
export function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj;

  if (obj instanceof Date) {
    return new Date(obj.getTime());
  }

  if (obj instanceof Array) {
    return obj.map((item) => deepClone(item));
  }

  if (obj instanceof Object) {
    const cloned = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        cloned[key] = deepClone(obj[key]);
      }
    }
    return cloned;
  }

  return obj;
}

export default {
  formatDateIND,
  formatTime12h,
  calculateDuration,
  formatCurrency,
  formatDiscount,
  formatRating,
  truncateText,
  capitalize,
  slugify,
  generateId,
  createRecord,
  updateRecord,
  formatFileSize,
  delay,
  debounce,
  throttle,
  deepClone,
};

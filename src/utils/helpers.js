/**
 * Nilgiris Travel - Global Helper Library
 * Optimized for Travel UX, Performance, and consistent Data Presentation.
 */

/**
 * 1. CURRENCY FORMATTING (INR)
 * Wired to: All price displays, cards, and summaries.
 */
export const formatCurrency = (amount, decimals = 0) => {
  if (amount === null || amount === undefined) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: decimals,
  }).format(amount);
};

/**
 * 2. TRAVEL DATE FORMATTING
 * Converts ISO strings to "26 Mar 2026"
 */
export const formatDate = (date, options = {}) => {
  if (!date) return "TBD";
  try {
    const d = new Date(date);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      ...options,
    });
  } catch (e) {
    return String(date);
  }
};

/**
 * 3. BUS/CAB DURATION CALCULATOR
 * Specifically handles "HH:mm" strings from the busService.
 */
export const calculateDuration = (start, end) => {
  if (!start || !end) return "N/A";
  try {
    const [sH, sM] = start.split(":").map(Number);
    const [eH, eM] = end.split(":").map(Number);
    let mins = (eH * 60 + eM) - (sH * 60 + sM);
    if (mins < 0) mins += 1440; // Handle overnight trips
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  } catch {
    return "N/A";
  }
};

/**
 * 4. UI STATUS WIRING
 * Returns consistent Tailwind colors for booking statuses.
 */
export const getStatusConfig = (status) => {
  const map = {
    Confirmed: { color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-100" },
    Pending: { color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-100" },
    Cancelled: { color: "text-rose-600", bg: "bg-rose-50", border: "border-rose-100" },
    Completed: { color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100" },
  };
  return map[status] || map.Pending;
};

/**
 * 5. SEARCH PERFORMANCE (Debounce)
 * Prevents UI lag in Hotel/Cab search inputs.
 */
export const debounce = (fn, ms = 300) => {
  let timeoutId;
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), ms);
  };
};

/**
 * 6. TEXT UTILS
 */
export const truncate = (text, len = 40) => {
  if (!text) return "";
  return text.length > len ? `${text.substring(0, len)}...` : text;
};

export const slugify = (text) => {
  return text?.toString().toLowerCase().trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
};

/**
 * 7. RECORD & ID GENERATION
 */
export const generateBookingId = () => `NTX-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

export const createTimestampedRecord = (data) => ({
  id: Date.now(),
  ...data,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

export default {
  formatCurrency,
  formatDate,
  calculateDuration,
  getStatusConfig,
  debounce,
  truncate,
  slugify,
  generateBookingId,
  createTimestampedRecord
};
/**
 * Nilgiris Travel - Advanced Validation Engine
 * Optimized for Travel Bookings, Indian Mobile Standards, and Security.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const NAME_REGEX = /^[a-zA-Z\s]{2,50}$/;

export const validators = {
  /**
   * Sanitizes input strings to prevent basic HTML/Script injection
   */
  sanitize: (str) => {
    if (typeof str !== 'string') return str;
    return str.replace(/[<>]/g, "").trim();
  },

  /**
   * Email validation
   */
  email: (email) => {
    if (!email) return { valid: false, message: 'Email address is required' };
    const sanitized = email.trim();
    if (!EMAIL_REGEX.test(sanitized)) {
      return { valid: false, message: 'Please enter a valid email (e.g. name@mail.com)' };
    }
    return { valid: true, value: sanitized };
  },

  /**
   * Indian Phone validation (10 digits starting with 6-9)
   */
  phone: (phone) => {
    if (!phone) return { valid: false, message: 'Phone number is required' };
    const cleaned = phone.toString().replace(/\D/g, ""); // Remove non-digits
    if (!PHONE_REGEX.test(cleaned)) {
      return { valid: false, message: 'Enter a valid 10-digit mobile number' };
    }
    return { valid: true, value: cleaned };
  },

  /**
   * Password validation (Synchronized with Register UI: Min 6 chars)
   */
  password: (pass) => {
    if (!pass) return { valid: false, message: 'Password is required' };
    if (pass.length < 6) {
      return { valid: false, message: 'Password must be at least 6 characters' };
    }
    return { valid: true };
  },

  /**
   * Name validation
   */
  name: (name) => {
    if (!name) return { valid: false, message: 'Full name is required' };
    if (!NAME_REGEX.test(name.trim())) {
      return { valid: false, message: 'Name should be 2-50 characters (letters only)' };
    }
    return { valid: true, value: name.trim() };
  },

  /**
   * Future Date validation (Critical for Bookings)
   */
  isFutureDate: (dateString) => {
    if (!dateString) return { valid: false, message: 'Date is required' };
    const date = new Date(dateString);
    const now = new Date();
    if (isNaN(date.getTime())) return { valid: false, message: 'Invalid date format' };
    if (date < now) return { valid: false, message: 'Travel date cannot be in the past' };
    return { valid: true };
  },

  /**
   * Hotel Check-out logic
   */
  isStayValid: (checkIn, checkOut) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (end <= start) {
      return { valid: false, message: 'Check-out must be after Check-in' };
    }
    return { valid: true };
  }
};

/**
 * WIRED: Specific validator for the Billing/Checkout Page
 */
export const validateCheckoutForm = (data) => {
  const nameCheck = validators.name(data.travelerName);
  if (!nameCheck.valid) return nameCheck.message;

  const emailCheck = validators.email(data.travelerEmail);
  if (!emailCheck.valid) return emailCheck.message;

  const phoneCheck = validators.phone(data.travelerPhone);
  if (!phoneCheck.valid) return phoneCheck.message;

  if (!data.billingAddress || data.billingAddress.length < 5) {
    return "Please provide a complete billing address.";
  }

  return null; // All good
};

/**
 * WIRED: Specific validator for Search Bars (Cabs/Buses)
 */
export const validateRouteSearch = (from, to) => {
  if (!from || from.length < 2) return "Please enter a valid pickup location";
  if (!to || to.length < 2) return "Please enter a valid destination";
  if (from.toLowerCase().trim() === to.toLowerCase().trim()) {
    return "Pickup and destination cannot be the same";
  }
  return null;
};

export default validators;
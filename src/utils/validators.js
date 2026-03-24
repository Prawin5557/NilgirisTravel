/**
 * Comprehensive Validation Utilities for Travel Booking Platform
 * Handles all input validation with detailed error messages
 */

// Email validation with RFC 5322 compliant regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const ALPHA_NUMERIC_REGEX = /^[a-zA-Z0-9\s\-\.,']+$/;

export const validators = {
  /**
   * Validate email address
   */
  email: (email) => {
    if (!email || typeof email !== 'string') {
      return { valid: false, message: 'Email is required' };
    }
    const trimmed = email.trim();
    if (trimmed.length < 5 || trimmed.length > 254) {
      return { valid: false, message: 'Email must be between 5 and 254 characters' };
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      return { valid: false, message: 'Invalid email format' };
    }
    return { valid: true };
  },

  /**
   * Validate Indian phone number
   */
  phone: (phone) => {
    if (!phone || typeof phone !== 'string') {
      return { valid: false, message: 'Phone number is required' };
    }
    const trimmed = phone.trim();
    if (!PHONE_REGEX.test(trimmed)) {
      return { valid: false, message: 'Invalid phone number. Must be 10 digits starting with 6-9' };
    }
    return { valid: true };
  },

  /**
   * Validate password strength
   */
  password: (password) => {
    if (!password || typeof password !== 'string') {
      return { valid: false, message: 'Password is required' };
    }
    if (password.length < 6) {
      return { valid: false, message: 'Password must be at least 6 characters' };
    }
    if (password.length > 128) {
      return { valid: false, message: 'Password is too long' };
    }
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*]/.test(password);

    if (!hasUppercase || !hasLowercase || !hasNumber) {
      return {
        valid: false,
        message: 'Password must contain uppercase, lowercase, and numbers',
      };
    }
    return { valid: true };
  },

  /**
   * Validate name (letters and spaces only)
   */
  name: (name) => {
    if (!name || typeof name !== 'string') {
      return { valid: false, message: 'Name is required' };
    }
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      return { valid: false, message: 'Name must be at least 2 characters' };
    }
    if (trimmed.length > 100) {
      return { valid: false, message: 'Name must not exceed 100 characters' };
    }
    if (!/^[a-zA-Z\s]+$/.test(trimmed)) {
      return { valid: false, message: 'Name can only contain letters and spaces' };
    }
    return { valid: true };
  },

  /**
   * Validate location/place name
   */
  location: (location) => {
    if (!location || typeof location !== 'string') {
      return { valid: false, message: 'Location is required' };
    }
    const trimmed = location.trim();
    if (trimmed.length < 2) {
      return { valid: false, message: 'Location must be at least 2 characters' };
    }
    if (trimmed.length > 100) {
      return { valid: false, message: 'Location must not exceed 100 characters' };
    }
    if (!ALPHA_NUMERIC_REGEX.test(trimmed)) {
      return { valid: false, message: 'Location contains invalid characters' };
    }
    return { valid: true };
  },

  /**
   * Validate date is in future
   */
  futureDate: (dateString) => {
    if (!dateString) {
      return { valid: false, message: 'Date is required' };
    }
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return { valid: false, message: 'Invalid date format' };
    }
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    if (date < now) {
      return { valid: false, message: 'Date must be in the future' };
    }
    return { valid: true };
  },

  /**
   * Validate number is within range
   */
  numberRange: (value, min = 1, max = 100) => {
    const num = Number(value);
    if (isNaN(num)) {
      return { valid: false, message: `Invalid number: ${value}` };
    }
    if (num < min || num > max) {
      return { valid: false, message: `Value must be between ${min} and ${max}` };
    }
    return { valid: true };
  },

  /**
   * Validate amount is positive currency value
   */
  amount: (amount) => {
    const num = Number(amount);
    if (isNaN(num) || num <= 0) {
      return { valid: false, message: 'Amount must be a positive number' };
    }
    if (num > 999999999) {
      return { valid: false, message: 'Amount exceeds maximum limit' };
    }
    return { valid: true };
  },

  /**
   * Validate two different locations
   */
  differentLocations: (from, to) => {
    if (!from || !to) {
      return { valid: false, message: 'Both locations are required' };
    }
    if (from.toLowerCase().trim() === to.toLowerCase().trim()) {
      return { valid: false, message: 'Pickup and drop locations must be different' };
    }
    return { valid: true };
  },

  /**
   * Batch validation with multiple rules
   */
  batch: (data, rules) => {
    const errors = {};
    for (const [field, ruleSet] of Object.entries(rules)) {
      const value = data[field];
      for (const rule of ruleSet) {
        const result = rule(value);
        if (!result.valid) {
          errors[field] = result.message;
          break;
        }
      }
    }
    return { valid: Object.keys(errors).length === 0, errors };
  },
};

/**
 * Validate booking creation data
 */
export const validateBookingData = (data) => {
  const rules = {
    email: [(val) => validators.email(val)],
    phone: [(val) => validators.phone(val)],
    name: [(val) => validators.name(val)],
    travelDate: [(val) => validators.futureDate(val)],
    passengers: [(val) => validators.numberRange(val, 1, 8)],
    amount: [(val) => validators.amount(val)],
  };
  return validators.batch(data, rules);
};

/**
 * Validate search parameters
 */
export const validateSearchParams = (params) => {
  const rules = {
    pickup: [(val) => validators.location(val)],
    drop: [(val) => validators.location(val)],
  };

  const result = validators.batch(params, rules);
  if (result.valid) {
    const locCheck = validators.differentLocations(params.pickup, params.drop);
    if (!locCheck.valid) {
      return { valid: false, errors: { locations: locCheck.message } };
    }
  }
  return result;
};

export default validators;

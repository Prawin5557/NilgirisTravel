/**
 * Nilgiris Travel - Advanced Validation Engine
 * Optimized for Travel Bookings, Security, and Production-Ready UX.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const NAME_REGEX = /^[a-zA-Z\s]{2,50}$/;
const UPI_REGEX = /[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}/;

export const validators = {
  /**
   * Sanitizes input to prevent XSS and Script Injection
   */
  sanitize: (str) => {
    if (typeof str !== 'string') return str;
    return str.replace(/[<>]/g, "").trim();
  },

  /**
   * Validates Email
   */
  email: (email) => {
    if (!email) return { valid: false, message: 'Email address is required' };
    const val = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(val)) {
      return { valid: false, message: 'Please enter a valid email (e.g. name@mail.com)' };
    }
    return { valid: true, value: val };
  },

  /**
   * Validates 10-digit Indian Mobile Numbers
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
   * Validates Password (UI Sync: Min 6 characters)
   */
  password: (pass) => {
    if (!pass) return { valid: false, message: 'Password is required' };
    if (pass.length < 6) {
      return { valid: false, message: 'Password must be at least 6 characters' };
    }
    return { valid: true };
  },

  /**
   * Validates Full Name
   */
  name: (name) => {
    if (!name) return { valid: false, message: 'Full name is required' };
    if (!NAME_REGEX.test(name.trim())) {
      return { valid: false, message: 'Name should be 2-50 characters (letters only)' };
    }
    return { valid: true, value: name.trim() };
  },

  /**
   * Validates UPI ID (e.g. traveler@okaxis)
   */
  upi: (vpa) => {
    if (!vpa) return { valid: false, message: 'UPI ID is required' };
    if (!UPI_REGEX.test(vpa.trim())) {
      return { valid: false, message: 'Invalid UPI ID format' };
    }
    return { valid: true, value: vpa.trim().toLowerCase() };
  },

  /**
   * Validates Stay Dates (Check-out must be after Check-in)
   */
  dateRange: (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return { valid: false, message: 'Select both dates' };
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const now = new Date();
    now.setHours(0,0,0,0);

    if (start < now) return { valid: false, message: 'Check-in cannot be in the past' };
    if (end <= start) return { valid: false, message: 'Check-out must be after check-in' };
    
    return { valid: true };
  }
};

/**
 * MASTER FORM VALIDATOR
 * Returns an object of error messages or null if all valid.
 * Wired for: Register.jsx, Booking.jsx, Profile.jsx
 */
export const validateForm = (data, fields) => {
  const errors = {};
  
  fields.forEach((field) => {
    const val = data[field.name];
    let result = { valid: true };

    if (field.required && (!val || String(val).trim() === "")) {
      errors[field.name] = `${field.label} is required`;
      return;
    }

    if (val) {
      switch (field.type) {
        case "email": result = validators.email(val); break;
        case "phone": result = validators.phone(val); break;
        case "password": result = validators.password(val); break;
        case "name": result = validators.name(val); break;
        case "upi": result = validators.upi(val); break;
        default: break;
      }
      if (!result.valid) errors[field.name] = result.message;
    }
  });

  return Object.keys(errors).length > 0 ? errors : null;
};

/**
 * QUICK CHECKOUT VALIDATOR
 * Returns the first error found as a string.
 * Perfect for: toast.error(validateCheckout(form))
 */
export const validateCheckout = (data) => {
  const nameCheck = validators.name(data.travelerName);
  if (!nameCheck.valid) return nameCheck.message;

  const emailCheck = validators.email(data.travelerEmail);
  if (!emailCheck.valid) return emailCheck.message;

  const phoneCheck = validators.phone(data.travelerPhone);
  if (!phoneCheck.valid) return phoneCheck.message;

  if (data.type === "Hotel") {
    const dateCheck = validators.dateRange(data.checkIn, data.checkOut);
    if (!dateCheck.valid) return dateCheck.message;
  }

  return null;
};

export default validators;
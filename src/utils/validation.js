// Input Validation Utilities
export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validatePassword = (password) => {
  // At least 8 characters, 1 uppercase, 1 number
  return password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password);
};

export const validatePhone = (phone) => {
  const regex = /^(\+91)?[6-9]\d{9}$/;
  return regex.test(phone.replace(/\D/g, ""));
};

export const validateName = (name) => {
  return name.trim().length >= 2 && /^[a-zA-Z\s]+$/.test(name);
};

export const validateForm = (data, fields) => {
  const errors = {};

  fields.forEach((field) => {
    const value = data[field.name];

    if (field.required && !value) {
      errors[field.name] = `${field.label} is required`;
      return;
    }

    switch (field.type) {
      case "email":
        if (value && !validateEmail(value)) {
          errors[field.name] = "Invalid email address";
        }
        break;
      case "password":
        if (value && !validatePassword(value)) {
          errors[field.name] = "Password must be 8+ chars with uppercase and number";
        }
        break;
      case "phone":
        if (value && !validatePhone(value)) {
          errors[field.name] = "Invalid phone number";
        }
        break;
      case "text":
        if (field.name === "name" && value && !validateName(value)) {
          errors[field.name] = "Name should contain only letters and spaces";
        }
        break;
      default:
        break;
    }
  });

  return errors;
};

export const sanitizeInput = (input) => {
  // Remove potentially harmful characters
  return input
    .replace(/[<>\"']/g, "")
    .trim();
};

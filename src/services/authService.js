import apiClient from "./api/client";
import { normalizeUser } from "./userNormalizer";
import { demoLogin, demoRegister, isDemoMode } from "./demoService";
import { validators } from "../utils/validators";
import { parseApiError, logError } from "../utils/errorHandler";

/**
 * Validate login credentials
 */
function validateLoginCredentials(email, password) {
  const emailValidation = validators.email(email);
  if (!emailValidation.valid) {
    return { valid: false, message: emailValidation.message };
  }

  if (!password || password.length < 1) {
    return { valid: false, message: "Password is required" };
  }

  return { valid: true };
}

/**
 * Validate registration data
 */
function validateRegistrationData(name, email, phone, password) {
  const nameValidation = validators.name(name);
  if (!nameValidation.valid) {
    return { valid: false, message: nameValidation.message };
  }

  const emailValidation = validators.email(email);
  if (!emailValidation.valid) {
    return { valid: false, message: emailValidation.message };
  }

  const phoneValidation = validators.phone(phone);
  if (!phoneValidation.valid) {
    return { valid: false, message: phoneValidation.message };
  }

  const passwordValidation = validators.password(password);
  if (!passwordValidation.valid) {
    return { valid: false, message: passwordValidation.message };
  }

  return { valid: true };
}

/**
 * Login user
 */
export async function loginUser({ email, password }) {
  try {
    // Validate input
    const validation = validateLoginCredentials(email, password);
    if (!validation.valid) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: validation.message, code: "VALIDATION_ERROR" },
        },
      });
    }

    const payload = {
      email: email.trim().toLowerCase(),
      password,
    };

    let response;
    if (isDemoMode) {
      const demoResponse = await demoLogin(payload);
      response = demoResponse?.data;
    } else {
      const apiResponse = await apiClient.post("/auth/login", payload);
      response = apiResponse.data;
    }

    // Validate response
    if (!response || !response.token || !response.user) {
      throw new Error("Invalid login response");
    }

    // Normalize user data
    const normalizedUser = normalizeUser(response.user);

    return {
      token: response.token,
      refreshToken: response.refreshToken || null,
      user: normalizedUser,
      expiresIn: response.expiresIn || 86400, // 24 hours default
    };
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "loginUser", email });
    throw appError;
  }
}

/**
 * Register user
 */
export async function registerUser({ name, email, phone, password, accountType = "Customer" }) {
  try {
    // Validate input
    const validation = validateRegistrationData(name, email, phone, password);
    if (!validation.valid) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: validation.message, code: "VALIDATION_ERROR" },
        },
      });
    }

    const payload = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password,
      accountType,
    };

    let response;
    if (isDemoMode) {
      const demoResponse = await demoRegister(payload);
      response = demoResponse?.data;
    } else {
      const apiResponse = await apiClient.post("/auth/register", payload);
      response = apiResponse.data;
    }

    // Validate response
    if (!response || !response.token || !response.user) {
      throw new Error("Invalid registration response");
    }

    // Normalize user data
    const normalizedUser = normalizeUser(response.user);

    return {
      token: response.token,
      refreshToken: response.refreshToken || null,
      user: normalizedUser,
      expiresIn: response.expiresIn || 86400,
      message: "Registration successful",
    };
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "registerUser", email });
    throw appError;
  }
}

/**
 * Verify email
 */
export async function verifyEmail(email, code) {
  try {
    if (!email || !code) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Email and code are required", code: "VALIDATION_ERROR" },
        },
      });
    }

    const response = await apiClient.post("/auth/verify-email", {
      email: email.trim().toLowerCase(),
      code: code.trim(),
    });

    return response.data;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "verifyEmail", email });
    throw appError;
  }
}

/**
 * Resend verification code
 */
export async function resendVerificationCode(email) {
  try {
    const emailValidation = validators.email(email);
    if (!emailValidation.valid) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: emailValidation.message, code: "VALIDATION_ERROR" },
        },
      });
    }

    const response = await apiClient.post("/auth/resend-code", {
      email: email.trim().toLowerCase(),
    });

    return response.data;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "resendVerificationCode" });
    throw appError;
  }
}

/**
 * Request password reset
 */
export async function requestPasswordReset(email) {
  try {
    const emailValidation = validators.email(email);
    if (!emailValidation.valid) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: emailValidation.message, code: "VALIDATION_ERROR" },
        },
      });
    }

    const response = await apiClient.post("/auth/forgot-password", {
      email: email.trim().toLowerCase(),
    });

    return response.data;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "requestPasswordReset" });
    throw appError;
  }
}

/**
 * Reset password
 */
export async function resetPassword(email, code, newPassword) {
  try {
    if (!email || !code || !newPassword) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "All fields are required", code: "VALIDATION_ERROR" },
        },
      });
    }

    const passwordValidation = validators.password(newPassword);
    if (!passwordValidation.valid) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: passwordValidation.message, code: "VALIDATION_ERROR" },
        },
      });
    }

    const response = await apiClient.post("/auth/reset-password", {
      email: email.trim().toLowerCase(),
      code: code.trim(),
      newPassword,
    });

    return response.data;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "resetPassword" });
    throw appError;
  }
}

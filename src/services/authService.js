import apiClient from "./api/client";
import { normalizeUser } from "./userNormalizer";
import { demoLogin, demoRegister, isDemoMode } from "./demoService";
import { validators } from "../utils/validators";
import { parseApiError, logError } from "../utils/errorHandler";

/**
 * Nilgiris Travel - Enterprise Authentication Service
 * Wires the frontend UI to either the Live Backend or the High-Fidelity Demo Mode.
 */

/**
 * 1. LOGIN USER
 * Wired to: Login.jsx
 */
export async function loginUser({ email, password }) {
  try {
    // Basic Client-side Validation Wiring
    if (!email || !password) {
      throw new Error("Credentials are required to access your account.");
    }

    const sanitizedEmail = email.trim().toLowerCase();

    let result;

    if (isDemoMode) {
      // Use Virtual Database (LocalStorage) logic
      const demoResponse = await demoLogin({ email: sanitizedEmail, password });
      result = demoResponse.data;
    } else {
      // Real API Call via Axios Client
      const response = await apiClient.post("/auth/login", { 
        email: sanitizedEmail, 
        password 
      });
      result = response.data;
    }

    // Wiring: Standardize result for AuthContext
    return {
      token: result.token,
      user: normalizeUser(result.user), // Syncs roles (Admin/Partner/User)
      message: "Access granted successfully."
    };

  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "loginUser", email });
    throw appError; // Formatted for toast.error() in the UI
  }
}

/**
 * 2. REGISTER USER
 * Wired to: Register.jsx
 */
export async function registerUser({ name, email, phone, password, accountType = "Customer" }) {
  try {
    // Precise Validation Engine Wiring
    const nameCheck = validators.name(name);
    const emailCheck = validators.email(email);
    const phoneCheck = validators.phone(phone);
    const passCheck = validators.password(password);

    if (!nameCheck.valid) throw new Error(nameCheck.message);
    if (!emailCheck.valid) throw new Error(emailCheck.message);
    if (!phoneCheck.valid) throw new Error(phoneCheck.message);
    if (!passCheck.valid) throw new Error(passCheck.message);

    const payload = {
      name: name.trim(),
      email: emailCheck.value,
      phone: phoneCheck.value,
      password,
      accountType, // "Business" (for Partners) or "Customer" (for Travelers)
    };

    let result;

    if (isDemoMode) {
      const demoResponse = await demoRegister(payload);
      result = demoResponse.data;
    } else {
      const response = await apiClient.post("/auth/register", payload);
      result = response.data;
    }

    return {
      token: result.token,
      user: normalizeUser(result.user),
      message: "Registration successful! Welcome to the Nilgiris."
    };

  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "registerUser", email });
    throw appError;
  }
}

/**
 * 3. FORGOT PASSWORD REQUEST
 */
export async function requestPasswordReset(email) {
  try {
    const emailCheck = validators.email(email);
    if (!emailCheck.valid) throw new Error(emailCheck.message);

    if (isDemoMode) return { message: `Demo Mode: Reset link dispatched to ${email}` };

    const response = await apiClient.post("/auth/forgot-password", { 
      email: email.trim().toLowerCase() 
    });
    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
}

/**
 * 4. RESET PASSWORD EXECUTION
 */
export async function resetPassword(email, code, newPassword) {
  try {
    const passCheck = validators.password(newPassword);
    if (!passCheck.valid) throw new Error(passCheck.message);

    if (isDemoMode) return { message: "Account security updated successfully (Demo)" };

    const response = await apiClient.post("/auth/reset-password", {
      email: email.trim().toLowerCase(),
      code: code.trim(),
      newPassword,
    });

    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
}

/**
 * 5. EMAIL VERIFICATION
 */
export async function verifyEmail(email, code) {
  try {
    if (isDemoMode) return { message: "Account verified (Demo)" };

    const response = await apiClient.post("/auth/verify-email", {
      email: email.trim().toLowerCase(),
      code: code.trim(),
    });

    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
}

/**
 * 6. SESSION VALIDATION (Wiring the 'Perfect Refresh')
 * Call this on app boot to ensure the token in localStorage is still valid.
 */
export async function validateSession() {
  try {
    if (isDemoMode) return { valid: true };
    
    const response = await apiClient.get("/auth/validate");
    return { valid: true, user: normalizeUser(response.data.user) };
  } catch (error) {
    return { valid: false };
  }
}
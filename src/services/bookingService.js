import apiClient from "./api/client";
import {
  demoCancelUnifiedBooking,
  demoCreateUnifiedBooking,
  demoGetUnifiedUserBookings,
} from "./demoBookingService";
import { isDemoMode } from "./demoService";
import { validators } from "../utils/validators";
import { parseApiError, logError } from "../utils/errorHandler";

/**
 * Validate booking data
 */
function validateBookingPayload(payload) {
  if (!payload.type) {
    return { valid: false, message: "Booking type is required" };
  }

  const validTypes = ["Hotel", "Bus", "Cab", "Package", "Adventure"];
  if (!validTypes.includes(payload.type)) {
    return { valid: false, message: `Invalid booking type: ${payload.type}` };
  }

  if (!payload.title) {
    return { valid: false, message: "Booking title is required" };
  }

  const amountValidation = validators.amount(payload.totalAmount);
  if (!amountValidation.valid) {
    return { valid: false, message: amountValidation.message };
  }

  if (payload.billing) {
    const emailValidation = validators.email(payload.billing.email);
    if (!emailValidation.valid) {
      return { valid: false, message: `Billing email: ${emailValidation.message}` };
    }

    const phoneValidation = validators.phone(payload.billing.phone);
    if (!phoneValidation.valid) {
      return { valid: false, message: `Billing phone: ${phoneValidation.message}` };
    }
  }

  return { valid: true };
}

/**
 * Create booking
 */
export async function createBooking(payload) {
  try {
    // Validate payload
    const validation = validateBookingPayload(payload);
    if (!validation.valid) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: validation.message, code: "VALIDATION_ERROR" },
        },
      });
    }

    // Sanitize payment info
    const sanitizedPayload = { ...payload };
    if (sanitizedPayload.billing) {
      sanitizedPayload.billing = {
        ...sanitizedPayload.billing,
        cardNumber: undefined,
        cvv: undefined,
      };
    }

    let response;
    if (isDemoMode) {
      const demoResponse = await demoCreateUnifiedBooking(sanitizedPayload);
      // demoCreateUnifiedBooking returns { data: booking }, while API route returns booking directly in data.
      response = demoResponse?.data || demoResponse;
    } else {
      const apiResponse = await apiClient.post("/bookings", sanitizedPayload);
      response = apiResponse.data;
    }

    if (!response || !response.id) {
      throw new Error("Invalid booking response");
    }

    return response;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "createBooking", type: payload.type });
    throw appError;
  }
}

/**
 * Confirm hotel booking
 */
export async function confirmBooking(payload) {
  try {
    return createBooking({ ...payload, type: "Hotel" });
  } catch (error) {
    logError(error, { context: "confirmBooking" });
    throw error;
  }
}

/**
 * Get user bookings
 */
export async function getUserBookings(filters = {}) {
  try {
    let response;
    if (isDemoMode) {
      response = await demoGetUnifiedUserBookings();
    } else {
      const queryParams = new URLSearchParams();
      if (filters.type) queryParams.append("type", filters.type);
      if (filters.status) queryParams.append("status", filters.status);

      const apiResponse = await apiClient.get(
        `/bookings${queryParams.toString() ? `?${queryParams.toString()}` : ""}`
      );
      response = apiResponse.data;
    }

    if (!Array.isArray(response)) {
      return [];
    }

    // Sort by creation date (newest first)
    return response.sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getUserBookings" });
    throw appError;
  }
}

/**
 * Get booking by ID
 */
export async function getBookingById(id) {
  try {
    if (!id || typeof id !== "string") {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Booking ID is required", code: "VALIDATION_ERROR" },
        },
      });
    }

    const response = await apiClient.get(`/bookings/${id}`);
    return response.data;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getBookingById", id });
    throw appError;
  }
}

/**
 * Cancel booking
 */
export async function cancelUserBooking(id) {
  try {
    if (!id || typeof id !== "string") {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Booking ID is required", code: "VALIDATION_ERROR" },
        },
      });
    }

    let response;
    if (isDemoMode) {
      response = await demoCancelUnifiedBooking(id);
    } else {
      const apiResponse = await apiClient.post(`/bookings/${id}/cancel`);
      response = apiResponse.data;
    }

    return response;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "cancelUserBooking", id });
    throw appError;
  }
}

/**
 * Update booking
 */
export async function updateBooking(id, updates) {
  try {
    if (!id || typeof id !== "string") {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Booking ID is required", code: "VALIDATION_ERROR" },
        },
      });
    }

    if (!updates || Object.keys(updates).length === 0) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "No updates provided", code: "VALIDATION_ERROR" },
        },
      });
    }

    const response = await apiClient.patch(`/bookings/${id}`, updates);
    return response.data;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "updateBooking", id });
    throw appError;
  }
}

/**
 * Download invoice
 */
export async function downloadInvoice(bookingId) {
  try {
    if (!bookingId) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Booking ID is required", code: "VALIDATION_ERROR" },
        },
      });
    }

    const response = await apiClient.get(`/bookings/${bookingId}/invoice`, {
      responseType: "blob",
    });

    return response.data;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "downloadInvoice", id: bookingId });
    throw appError;
  }
}

import apiClient from "./api/client";
import {
  demoCancelUnifiedBooking,
  demoCreateUnifiedBooking,
  demoGetUnifiedUserBookings,
} from "./demoBookingService";
import { isDemoMode } from "./demoService";
import { validators, validateCheckoutForm } from "../utils/validators";
import { parseApiError, logError } from "../utils/errorHandler";
import { toast } from "sonner";

/**
 * Nilgiris Travel - Master Booking Service
 * The bridge between the Checkout UI and the Database/Demo Storage.
 */

/**
 * 1. CREATE BOOKING
 * Wired to: Booking.jsx (Step 3 Confirm Button)
 */
export async function createBooking(payload) {
  try {
    // A. Validation Wiring
    const error = validateCheckoutForm(payload);
    if (error) throw new Error(error);

    // B. Sanitization (Security Wiring)
    // We strictly remove sensitive payment info before it touches the network/logs
    const sanitizedPayload = { 
      ...payload,
      billing: payload.billing ? {
        ...payload.billing,
        cvv: undefined, // Never send CVV to the database
        cardNumber: payload.billing.cardNumber?.slice(-4) // Only store last 4 digits
      } : null,
      createdAt: new Date().toISOString(),
      status: payload.status || "Confirmed"
    };

    let result;

    if (isDemoMode) {
      // Use LocalStorage-based demo logic
      const demoResponse = await demoCreateUnifiedBooking(sanitizedPayload);
      result = demoResponse?.data || demoResponse;
    } else {
      // Real API Call
      const apiResponse = await apiClient.post("/bookings", sanitizedPayload);
      result = apiResponse.data;
    }

    if (!result || !result.id) throw new Error("Server failed to generate booking ID.");

    return result;

  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "createBooking", type: payload?.type });
    throw appError;
  }
}

/**
 * 2. GET USER BOOKINGS
 * Wired to: MyBookings.jsx
 */
export async function getUserBookings(filters = {}) {
  try {
    let data;

    if (isDemoMode) {
      data = await demoGetUnifiedUserBookings();
    } else {
      const params = new URLSearchParams();
      if (filters.type && filters.type !== "All") params.append("type", filters.type);
      if (filters.status) params.append("status", filters.status);

      const response = await apiClient.get(`/bookings?${params.toString()}`);
      data = response.data;
    }

    if (!Array.isArray(data)) return [];

    // Sort: Newest trips at the top
    return data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  } catch (error) {
    throw parseApiError(error);
  }
}

/**
 * 3. CANCEL BOOKING
 * Wired to: MyBookings.jsx (Trash Icon)
 */
export async function cancelUserBooking(id) {
  try {
    if (!id) throw new Error("Booking reference ID is required.");

    let result;
    if (isDemoMode) {
      result = await demoCancelUnifiedBooking(id);
    } else {
      const response = await apiClient.post(`/bookings/${id}/cancel`);
      result = response.data;
    }

    return result;
  } catch (error) {
    throw parseApiError(error);
  }
}

/**
 * 4. DOWNLOAD INVOICE
 * Wired to: MyBookings.jsx & Success Screen
 */
export async function getInvoiceBlob(bookingId) {
  try {
    if (isDemoMode) {
      throw new Error("PDF generation requires a live server. Using text invoice fallback.");
    }

    const response = await apiClient.get(`/bookings/${bookingId}/invoice`, {
      responseType: "blob",
    });

    return response.data;
  } catch (error) {
    // If PDF fails, our UI is wired to use the client-side text invoice we built in utils/invoice.js
    throw parseApiError(error);
  }
}

/**
 * 5. GET BOOKING BY ID (For Details/Tracking)
 */
export async function getBookingById(id) {
  try {
    if (isDemoMode) {
      const all = await demoGetUnifiedUserBookings();
      return all.find(b => b.id === id || b.bookingCode === id);
    }
    const response = await apiClient.get(`/bookings/${id}`);
    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
}
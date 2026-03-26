import apiClient from "./api/client";
import { demoBookBus, demoGetBuses, demoGetBusSeats, isDemoMode } from "./demoService";
import { validators, validateRouteSearch } from "../utils/validators";
import { parseApiError, logError } from "../utils/errorHandler";
import { toast } from "sonner";

/**
 * Nilgiris Travel - Master Bus Service
 * Wires the Bus Search and Selection UI to the API or Demo Backend.
 */

/**
 * 1. GET AVAILABLE BUSES
 * Wired to: Bus.jsx (Search Button)
 */
export async function getBuses(filters = {}) {
  try {
    // A. Validation Wiring: Ensure route is valid before network call
    const validationError = validateRouteSearch(filters.from, filters.to);
    if (validationError) {
      throw new Error(validationError);
    }

    let data;
    if (isDemoMode) {
      // Use LocalStorage/Mock logic
      data = await demoGetBuses(filters);
    } else {
      // Real API Call
      const params = new URLSearchParams();
      params.append("from", filters.from);
      params.append("to", filters.to);
      if (filters.date) params.append("date", filters.date);

      const response = await apiClient.get(`/buses?${params.toString()}`);
      data = response.data;
    }

    if (!Array.isArray(data)) return [];

    // B. Logic Wiring: Apply UI filters (AC, Sleeper, Sort)
    let processedList = [...data];

    if (filters.ac) {
      processedList = processedList.filter(bus => bus.busType.toLowerCase().includes("a/c"));
    }
    if (filters.sleeper) {
      processedList = processedList.filter(bus => bus.busType.toLowerCase().includes("sleeper"));
    }
    if (filters.rating) {
      processedList = processedList.filter(bus => Number(bus.rating) >= filters.rating);
    }

    // C. Sorting Wiring
    if (filters.sortBy === "price") {
      processedList.sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === "rating") {
      processedList.sort((a, b) => Number(b.rating) - Number(a.rating));
    }

    return processedList;

  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getBuses", filters });
    throw appError;
  }
}

/**
 * 2. GET BUS SEAT MAP
 * Wired to: Bus.jsx (Select Seats Panel)
 */
export async function getBusSeats(busId) {
  try {
    if (!busId) throw new Error("Bus selection is required.");

    let data;
    if (isDemoMode) {
      data = await demoGetBusSeats(busId);
    } else {
      const response = await apiClient.get(`/buses/${busId}/seats`);
      data = response.data;
    }

    // If API returns a single object { seats: [] }, flatten it for the UI
    return Array.isArray(data) ? data : (data.seats || []);

  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getBusSeats", busId });
    throw appError;
  }
}

/**
 * 3. BOOK BUS TICKETS
 * Note: In our current "Fully Wired" project, this is typically handled 
 * by the createBooking() function in bookingService.js during checkout.
 */
export async function bookBus(payload) {
  try {
    // Validation Wiring
    if (!payload.busId || !payload.seats?.length) {
      throw new Error("Invalid booking selection.");
    }

    let result;
    if (isDemoMode) {
      result = await demoBookBus(payload);
    } else {
      const response = await apiClient.post("/buses/book", payload);
      result = response.data;
    }

    return result;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "bookBus", busId: payload.busId });
    throw appError;
  }
}

/**
 * 4. GET BUS DETAILS
 */
export async function getBusDetails(busId) {
  try {
    if (isDemoMode) {
      const all = await demoGetBuses({});
      return all.find(b => b.id === busId);
    }
    const response = await apiClient.get(`/buses/${busId}`);
    return response.data;
  } catch (error) {
    throw parseApiError(error);
  }
}
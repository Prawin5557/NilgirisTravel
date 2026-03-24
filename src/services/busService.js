import apiClient from "./api/client";
import { demoBookBus, demoGetBuses, demoGetBusSeats, isDemoMode } from "./demoService";
import { validators } from "../utils/validators";
import { parseApiError, logError } from "../utils/errorHandler";

/**
 * Validate search parameters
 */
function validateSearchParams(filters) {
  if (!filters.from || !filters.to) {
    return {
      valid: false,
      message: "From and To locations are required",
    };
  }

  const locCheck = validators.differentLocations(filters.from, filters.to);
  if (!locCheck.valid) {
    return locCheck;
  }

  return { valid: true };
}

/**
 * Get available buses
 */
export async function getBuses(filters = {}) {
  try {
    // Validate search parameters
    const validation = validateSearchParams(filters);
    if (!validation.valid) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: validation.message, code: "VALIDATION_ERROR" },
        },
      });
    }

    let response;
    if (isDemoMode) {
      response = await demoGetBuses(filters);
    } else {
      const queryParams = new URLSearchParams();
      queryParams.append("from", filters.from);
      queryParams.append("to", filters.to);
      if (filters.date) queryParams.append("date", filters.date);

      const apiResponse = await apiClient.get(`/buses?${queryParams.toString()}`);
      response = apiResponse.data;
    }

    if (!Array.isArray(response)) {
      return [];
    }

    // Apply additional filters if provided
    let filtered = response;

    if (filters.minPrice || filters.maxPrice) {
      filtered = filtered.filter((bus) => {
        const price = bus.price || 0;
        if (filters.minPrice && price < filters.minPrice) return false;
        if (filters.maxPrice && price > filters.maxPrice) return false;
        return true;
      });
    }

    if (filters.busType) {
      filtered = filtered.filter((bus) =>
        bus.busType?.toLowerCase().includes(filters.busType.toLowerCase())
      );
    }

    if (filters.minRating !== undefined) {
      filtered = filtered.filter((bus) => (Number(bus.rating) || 0) >= filters.minRating);
    }

    // Sort results
    if (filters.sortBy === "price") {
      filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (filters.sortBy === "rating") {
      filtered.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    } else if (filters.sortBy === "seats") {
      filtered.sort((a, b) => (b.availableSeats || 0) - (a.availableSeats || 0));
    }

    return JSON.parse(JSON.stringify(filtered));
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getBuses", filters });
    throw appError;
  }
}

/**
 * Get bus seats/availability
 */
export async function getBusSeats(busId) {
  try {
    if (!busId) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Bus ID is required", code: "VALIDATION_ERROR" },
        },
      });
    }

    let response;
    if (isDemoMode) {
      response = await demoGetBusSeats(busId);
    } else {
      const apiResponse = await apiClient.get(`/buses/${busId}/seats`);
      response = apiResponse.data;
    }

    if (!response) {
      return { seats: {}, available: 0 };
    }

    return response;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getBusSeats", busId });
    throw appError;
  }
}

/**
 * Book bus tickets
 */
export async function bookBus(payload) {
  try {
    // Validate booking data
    if (!payload.busId) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Bus ID is required", code: "VALIDATION_ERROR" },
        },
      });
    }

    if (!payload.seats || payload.seats.length === 0) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "At least one seat must be selected", code: "VALIDATION_ERROR" },
        },
      });
    }

    if (!payload.passenger || payload.passenger.length === 0) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Passenger details required", code: "VALIDATION_ERROR" },
        },
      });
    }

    // Validate each passenger
    for (const passenger of payload.passenger) {
      const nameValidation = validators.name(passenger.name);
      if (!nameValidation.valid) {
        throw parseApiError({
          response: {
            status: 400,
            data: {
              error: `Passenger name: ${nameValidation.message}`,
              code: "VALIDATION_ERROR",
            },
          },
        });
      }

      if (passenger.age !== undefined) {
        const ageValidation = validators.numberRange(passenger.age, 1, 120);
        if (!ageValidation.valid) {
          throw parseApiError({
            response: {
              status: 400,
              data: { error: `Invalid age for ${passenger.name}`, code: "VALIDATION_ERROR" },
            },
          });
        }
      }
    }

    let response;
    if (isDemoMode) {
      response = await demoBookBus(payload);
    } else {
      const apiResponse = await apiClient.post("/buses/book", payload);
      response = apiResponse.data;
    }

    if (!response || !response.bookingId) {
      throw new Error("Invalid booking response");
    }

    return response;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "bookBus", busId: payload.busId });
    throw appError;
  }
}

/**
 * Get bus details
 */
export async function getBusDetails(busId) {
  try {
    if (!busId) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Bus ID is required", code: "VALIDATION_ERROR" },
        },
      });
    }

    const response = await apiClient.get(`/buses/${busId}`);
    return response.data;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getBusDetails", busId });
    throw appError;
  }
}

import apiClient from "./api/client";
import {
  demoCreateProperty,
  demoDeleteProperty,
  demoGetFeaturedProperties,
  demoGetProperties,
  demoGetPropertyById,
  isDemoMode,
} from "./demoService";
import { validators } from "../utils/validators";
import { parseApiError, logError } from "../utils/errorHandler";

/**
 * Get featured properties
 */
export async function getFeaturedProperties(limit = 6) {
  try {
    let response;
    if (isDemoMode) {
      response = await demoGetFeaturedProperties();
    } else {
      const apiResponse = await apiClient.get("/properties/featured", {
        params: { limit },
      });
      response = apiResponse.data;
    }

    if (!Array.isArray(response)) {
      return [];
    }

    return response.slice(0, limit);
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getFeaturedProperties" });
    throw appError;
  }
}

/**
 * Get all properties with filtering
 */
export async function getProperties(filters = {}) {
  try {
    let response;
    if (isDemoMode) {
      response = await demoGetProperties();
    } else {
      const queryParams = new URLSearchParams();
      if (filters.location) queryParams.append("location", filters.location);
      if (filters.type) queryParams.append("type", filters.type);
      if (filters.minPrice) queryParams.append("minPrice", filters.minPrice);
      if (filters.maxPrice) queryParams.append("maxPrice", filters.maxPrice);

      const apiResponse = await apiClient.get(
        `/properties${queryParams.toString() ? `?${queryParams.toString()}` : ""}`
      );
      response = apiResponse.data;
    }

    if (!Array.isArray(response)) {
      return [];
    }

    // Apply additional filters
    let filtered = response;

    if (filters.location) {
      filtered = filtered.filter((prop) =>
        prop.location?.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    if (filters.type) {
      filtered = filtered.filter(
        (prop) =>
          prop.type && prop.type.toLowerCase() === filters.type.toLowerCase()
      );
    }

    if (filters.minPrice || filters.maxPrice) {
      filtered = filtered.filter((prop) => {
        const price = prop.priceFrom || 0;
        if (filters.minPrice && price < filters.minPrice) return false;
        if (filters.maxPrice && price > filters.maxPrice) return false;
        return true;
      });
    }

    if (filters.minRating !== undefined) {
      filtered = filtered.filter((prop) => (prop.rating || 0) >= filters.minRating);
    }

    // Sort results
    if (filters.sortBy === "price-asc") {
      filtered.sort((a, b) => (a.priceFrom || 0) - (b.priceFrom || 0));
    } else if (filters.sortBy === "price-desc") {
      filtered.sort((a, b) => (b.priceFrom || 0) - (a.priceFrom || 0));
    } else if (filters.sortBy === "rating") {
      filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return JSON.parse(JSON.stringify(filtered));
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getProperties", filters });
    throw appError;
  }
}

/**
 * Get property by ID
 */
export async function getPropertyById(id) {
  try {
    if (!id) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Property ID is required", code: "VALIDATION_ERROR" },
        },
      });
    }

    let response;
    if (isDemoMode) {
      response = await demoGetPropertyById(id);
    } else {
      const apiResponse = await apiClient.get(`/properties/${id}`);
      response = apiResponse.data;
    }

    if (!response) {
      throw parseApiError({
        response: {
          status: 404,
          data: { error: "Property not found", code: "NOT_FOUND" },
        },
      });
    }

    return JSON.parse(JSON.stringify(response));
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getPropertyById", id });
    throw appError;
  }
}

/**
 * Create property
 */
export async function createProperty(payload) {
  try {
    // Validate property data
    if (!payload.name || payload.name.trim().length < 3) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Property name must be at least 3 characters", code: "VALIDATION_ERROR" },
        },
      });
    }

    const locationValidation = validators.location(payload.location);
    if (!locationValidation.valid) {
      throw locationValidation;
    }

    if (!payload.type) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Property type is required", code: "VALIDATION_ERROR" },
        },
      });
    }

    if (!payload.description || payload.description.trim().length < 10) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Description must be at least 10 characters", code: "VALIDATION_ERROR" },
        },
      });
    }

    const priceValidation = validators.amount(payload.priceFrom);
    if (!priceValidation.valid) {
      throw priceValidation;
    }

    let response;
    if (isDemoMode) {
      response = await demoCreateProperty(payload);
    } else {
      const apiResponse = await apiClient.post("/properties", payload);
      response = apiResponse.data;
    }

    if (!response || !response.id) {
      throw new Error("Invalid property creation response");
    }

    return response;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "createProperty", name: payload.name });
    throw appError;
  }
}

/**
 * Delete property
 */
export async function deleteProperty(id) {
  try {
    if (!id) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Property ID is required", code: "VALIDATION_ERROR" },
        },
      });
    }

    let response;
    if (isDemoMode) {
      response = await demoDeleteProperty(id);
    } else {
      const apiResponse = await apiClient.delete(`/properties/${id}`);
      response = apiResponse.data;
    }

    return response;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "deleteProperty", id });
    throw appError;
  }
}

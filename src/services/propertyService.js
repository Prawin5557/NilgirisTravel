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
import { toast } from "sonner";

/**
 * Nilgiris Travel - Master Property Service
 * Bridges the Hotels Catalog and Details UI to the Data Layer.
 */

// --- INTERNAL DATA MAPPER ---
// Ensures UI components always get the same key names
const normalizeProperty = (p) => ({
  ...p,
  id: p.id || p._id,
  title: p.name || p.title,
  price: Number(p.priceFrom || p.price || 0),
  image: p.imageUrl || p.image || "https://images.unsplash.com/photo-1566073771259-6a8506099945",
  rating: Number(p.rating || 0),
  reviews: Number(p.reviewCount || p.reviews || 0),
  location: p.location || "Nilgiris",
  amenities: Array.isArray(p.amenities) ? p.amenities : []
});

/**
 * 1. GET FEATURED PROPERTIES
 * Wired to: Home.jsx (Featured Stays Section)
 */
export async function getFeaturedProperties(limit = 6) {
  try {
    let data;
    if (isDemoMode) {
      data = await demoGetFeaturedProperties();
    } else {
      const response = await apiClient.get("/properties/featured", { params: { limit } });
      data = response.data;
    }
    
    return (data || []).slice(0, limit).map(normalizeProperty);
  } catch (error) {
    throw parseApiError(error);
  }
}

/**
 * 2. GET ALL PROPERTIES (With Advanced Filtering)
 * Wired to: Hotels.jsx (Main Catalog)
 */
export async function getProperties(filters = {}) {
  try {
    let data;
    if (isDemoMode) {
      data = await demoGetProperties();
    } else {
      const params = new URLSearchParams();
      if (filters.location) params.append("location", filters.location);
      if (filters.type && filters.type !== "All") params.append("type", filters.type);
      if (filters.minPrice) params.append("minPrice", filters.minPrice);
      if (filters.maxPrice) params.append("maxPrice", filters.maxPrice);

      const response = await apiClient.get(`/properties?${params.toString()}`);
      data = response.data;
    }

    if (!Array.isArray(data)) return [];

    // --- CLIENT-SIDE LOGIC WIRING ---
    // Handle specific filtering if API is generic
    let processed = data.map(normalizeProperty);

    if (filters.rating) {
      processed = processed.filter(p => p.rating >= Number(filters.rating));
    }

    // Sort Wiring
    if (filters.sortBy === "Price: Low to High") {
      processed.sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === "Price: High to Low") {
      processed.sort((a, b) => b.price - a.price);
    } else if (filters.sortBy === "Top Rated") {
      processed.sort((a, b) => b.rating - a.rating);
    }

    return processed;
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getProperties", filters });
    throw appError;
  }
}

/**
 * 3. GET PROPERTY BY ID
 * Wired to: Details.jsx
 */
export async function getPropertyById(id) {
  try {
    if (!id) throw new Error("Reference ID is missing.");

    let data;
    if (isDemoMode) {
      data = await demoGetPropertyById(id);
    } else {
      const response = await apiClient.get(`/properties/${id}`);
      data = response.data;
    }

    if (!data) throw new Error("Property not found.");
    return normalizeProperty(data);
  } catch (error) {
    throw parseApiError(error);
  }
}

/**
 * 4. CREATE PROPERTY
 * Wired to: PartnerDashboard.jsx (List Property Form)
 */
export async function createProperty(payload) {
  try {
    // Validation Wiring
    if (!payload.name || payload.name.length < 3) throw new Error("Enter a valid property name.");
    if (!payload.priceFrom || payload.priceFrom <= 0) throw new Error("Please set a valid base price.");

    let result;
    if (isDemoMode) {
      result = await demoCreateProperty(payload);
    } else {
      const response = await apiClient.post("/properties", payload);
      result = response.data;
    }

    toast.success("Property listed successfully!", {
      description: "It will appear in search results once verified."
    });
    return normalizeProperty(result);
  } catch (error) {
    const appError = parseApiError(error);
    toast.error(appError.message);
    throw appError;
  }
}

/**
 * 5. DELETE PROPERTY
 * Wired to: PartnerDashboard.jsx (Property Table)
 */
export async function deleteProperty(id) {
  try {
    if (isDemoMode) {
      await demoDeleteProperty(id);
    } else {
      await apiClient.delete(`/properties/${id}`);
    }
    toast.success("Listing removed.");
    return true;
  } catch (error) {
    toast.error("Could not remove property.");
    throw parseApiError(error);
  }
}
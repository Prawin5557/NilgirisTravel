import { demoAdventures, demoCabOptions, demoPackages } from "./demoTravelData";
import { parseApiError, logError } from "../utils/errorHandler";

/**
 * Get available cab options with error handling
 */
export async function getCabOptions(filters = {}) {
  try {
    if (!Array.isArray(demoCabOptions)) {
      throw new Error("Invalid cab options format");
    }

    // Apply filters if provided
    let filtered = demoCabOptions;

    if (filters.category) {
      filtered = filtered.filter(
        (cab) =>
          cab.category &&
          cab.category.toLowerCase().includes(filters.category.toLowerCase())
      );
    }

    if (filters.minPrice || filters.maxPrice) {
      filtered = filtered.filter((cab) => {
        const price = cab.baseFare || 0;
        if (filters.minPrice && price < filters.minPrice) return false;
        if (filters.maxPrice && price > filters.maxPrice) return false;
        return true;
      });
    }

    // Clone to avoid mutations
    return JSON.parse(JSON.stringify(filtered));
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getCabOptions", filters });
    throw appError;
  }
}

/**
 * Get available packages with error handling
 */
export async function getPackagesCatalog(filters = {}) {
  try {
    if (!Array.isArray(demoPackages)) {
      throw new Error("Invalid packages format");
    }

    let filtered = demoPackages;

    // Filter by destination
    if (filters.destination) {
      filtered = filtered.filter((pkg) =>
        pkg.title
          ?.toLowerCase()
          .includes(filters.destination.toLowerCase())
      );
    }

    // Filter by category
    if (filters.category) {
      filtered = filtered.filter(
        (pkg) =>
          pkg.category &&
          pkg.category.toLowerCase() === filters.category.toLowerCase()
      );
    }

    // Filter by price range
    if (filters.minPrice || filters.maxPrice) {
      filtered = filtered.filter((pkg) => {
        const price = pkg.price || 0;
        if (filters.minPrice && price < filters.minPrice) return false;
        if (filters.maxPrice && price > filters.maxPrice) return false;
        return true;
      });
    }

    // Filter by rating
    if (filters.minRating) {
      filtered = filtered.filter(
        (pkg) => (pkg.rating || 0) >= filters.minRating
      );
    }

    // Sort
    if (filters.sortBy) {
      if (filters.sortBy === "price-asc") {
        filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
      } else if (filters.sortBy === "price-desc") {
        filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
      } else if (filters.sortBy === "rating") {
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      }
    }

    return JSON.parse(JSON.stringify(filtered));
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getPackagesCatalog", filters });
    throw appError;
  }
}

/**
 * Get adventures catalog with error handling
 */
export async function getAdventuresCatalog(filters = {}) {
  try {
    if (!Array.isArray(demoAdventures)) {
      throw new Error("Invalid adventures format");
    }

    let filtered = demoAdventures;

    // Filter by category
    if (filters.category) {
      filtered = filtered.filter(
        (adventure) =>
          adventure.category &&
          adventure.category.toLowerCase() === filters.category.toLowerCase()
      );
    }

    // Filter by difficulty
    if (filters.difficulty) {
      filtered = filtered.filter(
        (adventure) =>
          adventure.difficulty &&
          adventure.difficulty.toLowerCase() === filters.difficulty.toLowerCase()
      );
    }

    // Filter by price range
    if (filters.minPrice || filters.maxPrice) {
      filtered = filtered.filter((adventure) => {
        const price = adventure.price || 0;
        if (filters.minPrice && price < filters.minPrice) return false;
        if (filters.maxPrice && price > filters.maxPrice) return false;
        return true;
      });
    }

    // Sort
    if (filters.sortBy) {
      if (filters.sortBy === "price-asc") {
        filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
      } else if (filters.sortBy === "price-desc") {
        filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
      } else if (filters.sortBy === "rating") {
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      }
    }

    return JSON.parse(JSON.stringify(filtered));
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getAdventuresCatalog", filters });
    throw appError;
  }
}

/**
 * Get single cab details
 */
export async function getCabDetails(cabId) {
  try {
    if (!cabId) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Cab ID is required", code: "VALIDATION_ERROR" },
        },
      });
    }

    const cab = demoCabOptions.find((c) => c.id === cabId);
    if (!cab) {
      throw parseApiError({
        response: {
          status: 404,
          data: { error: "Cab not found", code: "NOT_FOUND" },
        },
      });
    }

    return JSON.parse(JSON.stringify(cab));
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getCabDetails", id: cabId });
    throw appError;
  }
}

/**
 * Get single package details
 */
export async function getPackageDetails(packageId) {
  try {
    if (!packageId) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Package ID is required", code: "VALIDATION_ERROR" },
        },
      });
    }

    const pkg = demoPackages.find((p) => p.id === packageId);
    if (!pkg) {
      throw parseApiError({
        response: {
          status: 404,
          data: { error: "Package not found", code: "NOT_FOUND" },
        },
      });
    }

    return JSON.parse(JSON.stringify(pkg));
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getPackageDetails", id: packageId });
    throw appError;
  }
}

/**
 * Get single adventure details
 */
export async function getAdventureDetails(adventureId) {
  try {
    if (!adventureId) {
      throw parseApiError({
        response: {
          status: 400,
          data: { error: "Adventure ID is required", code: "VALIDATION_ERROR" },
        },
      });
    }

    const adventure = demoAdventures.find((a) => a.id === adventureId);
    if (!adventure) {
      throw parseApiError({
        response: {
          status: 404,
          data: { error: "Adventure not found", code: "NOT_FOUND" },
        },
      });
    }

    return JSON.parse(JSON.stringify(adventure));
  } catch (error) {
    const appError = parseApiError(error);
    logError(appError, { context: "getAdventureDetails", id: adventureId });
    throw appError;
  }
}

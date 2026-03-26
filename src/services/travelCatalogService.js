import { demoAdventures, demoCabOptions, demoPackages } from "./demoTravelData";
import { parseApiError, logError } from "../utils/errorHandler";

/**
 * Nilgiris Travel - Catalog Engine
 * This service handles data fetching for Cabs, Packages, and Adventures.
 * Standardized for both Demo and Real API integration.
 */

// Helper to simulate API latency (makes the project feel real)
const simulateNetwork = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * 1. CAB SERVICES
 * Wired to: /cab page
 */
export async function getCabOptions(filters = {}) {
  try {
    await simulateNetwork(600);
    let list = [...demoCabOptions];

    if (filters.category && filters.category !== 'All') {
      list = list.filter(cab => cab.category === filters.category);
    }

    if (filters.seats) {
      list = list.filter(cab => cab.seats >= Number(filters.seats));
    }

    return list;
  } catch (error) {
    throw parseApiError(error);
  }
}

/**
 * 2. TRAVEL PACKAGES
 * Wired to: /packages page
 */
export async function getPackagesCatalog(filters = {}) {
  try {
    await simulateNetwork(700);
    let list = [...demoPackages];

    // Search Wiring
    if (filters.search) {
      const query = filters.search.toLowerCase();
      list = list.filter(p => p.title.toLowerCase().includes(query) || p.location?.toLowerCase().includes(query));
    }

    // Filter Wiring
    if (filters.category && filters.category !== 'All') {
      list = list.filter(p => p.category === filters.category);
    }

    // Sort Wiring
    if (filters.sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    if (filters.sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    if (filters.sortBy === "rating") list.sort((a, b) => b.rating - a.rating);

    return list;
  } catch (error) {
    throw parseApiError(error);
  }
}

/**
 * 3. ADVENTURE ACTIVITIES
 * Wired to: /adventures page
 */
export async function getAdventuresCatalog(filters = {}) {
  try {
    await simulateNetwork(500);
    let list = [...demoAdventures];

    if (filters.category && filters.category !== 'All') {
      list = list.filter(a => a.category === filters.category);
    }

    if (filters.difficulty) {
      list = list.filter(a => a.difficulty === filters.difficulty);
    }

    return list;
  } catch (error) {
    throw parseApiError(error);
  }
}

/**
 * 4. UNIVERSAL DETAIL FETCHERS
 * Wired to: Details pages and Billing redirection
 */
export async function getCatalogItemById(type, id) {
  try {
    await simulateNetwork(300);
    let item;
    const numericId = Number(id);

    switch (type.toLowerCase()) {
      case 'cab': item = demoCabOptions.find(c => c.id === numericId); break;
      case 'package': item = demoPackages.find(p => p.id === numericId); break;
      case 'adventure': item = demoAdventures.find(a => a.id === numericId); break;
      default: throw new Error("Invalid Type");
    }

    if (!item) throw { response: { status: 404, data: { error: "Item not found" } } };
    return item;
  } catch (error) {
    throw parseApiError(error);
  }
}
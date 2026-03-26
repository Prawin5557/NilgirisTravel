import apiClient from "./api/client";
import { normalizeUser } from "./userNormalizer";
import { 
  parseApiError, 
  logError 
} from "../utils/errorHandler";
import { toast } from "sonner";

// WIRING: Importing the corrected named exports from the Demo Service
import {
  demoGetAdminBookings,
  demoGetAdminProperties,
  demoGetAdminStats,
  demoGetAdminUsers,
  demoUpdateAdminUserStatus,
  isDemoMode,
} from "./demoService";

/**
 * Nilgiris Travel - Master Administrative Service
 * Powering the Enterprise Console with Live API and Demo fallback logic.
 */

/**
 * 1. PLATFORM OVERVIEW STATS
 * Wired to: AdminDashboard.jsx (Overview Tab)
 */
export async function getAdminStats() {
  try {
    if (isDemoMode) {
      return await demoGetAdminStats();
    }
    const response = await apiClient.get("/admin/stats");
    return response.data;
  } catch (error) {
    logError(error, { context: "getAdminStats" });
    throw parseApiError(error);
  }
}

/**
 * 2. USER DIRECTORY MANAGEMENT
 * Wired to: AdminDashboard.jsx (Users Tab)
 */
export async function getAdminUsers() {
  try {
    let data;
    if (isDemoMode) {
      data = await demoGetAdminUsers();
    } else {
      const response = await apiClient.get("/admin/users");
      data = response.data;
    }
    // WIRING: Always normalize to ensure UI flags like isAdmin exist
    return (data || []).map(user => normalizeUser(user));
  } catch (error) {
    toast.error("User directory synchronization failed.");
    throw parseApiError(error);
  }
}

/**
 * 3. UPDATE USER PERMISSIONS/STATUS
 * Wired to: AdminDashboard.jsx (Ban/Unban Buttons)
 */
export async function updateAdminUserStatus(id, status) {
  try {
    let updated;
    if (isDemoMode) {
      updated = await demoUpdateAdminUserStatus(id, status);
    } else {
      const response = await apiClient.put(`/admin/users/${id}/status`, { status });
      updated = response.data;
    }
    
    toast.success(`User security status: ${status}`);
    return normalizeUser(updated);
  } catch (error) {
    const appError = parseApiError(error);
    toast.error(appError.message);
    throw appError;
  }
}

/**
 * 4. GLOBAL BOOKING LEDGER
 * Wired to: AdminDashboard.jsx (Bookings Tab)
 */
export async function getAdminBookings() {
  try {
    if (isDemoMode) {
      return await demoGetAdminBookings();
    }
    const response = await apiClient.get("/admin/bookings");
    return response.data;
  } catch (error) {
    toast.error("Master Ledger is currently offline.");
    throw parseApiError(error);
  }
}

/**
 * 5. PROPERTY INVENTORY CONTROL
 * Wired to: AdminDashboard.jsx (Properties Tab)
 */
export async function getAdminProperties() {
  try {
    if (isDemoMode) {
      return await demoGetAdminProperties();
    }
    const response = await apiClient.get("/admin/properties");
    return response.data;
  } catch (error) {
    toast.error("Inventory sync failed.");
    throw parseApiError(error);
  }
}

/**
 * 6. PROPERTY APPROVAL LOGIC
 * Essential for the 'Perfect' Admin Experience
 */
export async function updatePropertyStatus(propertyId, status) {
  try {
    if (isDemoMode) {
      // Simulate real delay for UX testing
      await new Promise(r => setTimeout(r, 600));
      return { id: propertyId, status };
    }
    const response = await apiClient.patch(`/admin/properties/${propertyId}`, { status });
    toast.success(`Property listing is now ${status}`);
    return response.data;
  } catch (error) {
    toast.error("Approval action failed.");
    throw parseApiError(error);
  }
}
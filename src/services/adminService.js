import apiClient from "./api/client";
import { demoGetAllUnifiedBookings, demoGetUnifiedBookingStats } from "./demoBookingService";
import { normalizeUser } from "./userNormalizer";
import {
  demoGetAdminBookings,
  demoGetAdminProperties,
  demoGetAdminStats,
  demoGetAdminUsers,
  demoUpdateAdminUserStatus,
  isDemoMode,
} from "./demoService";

export function getAdminStats() {
  if (isDemoMode) {
    return demoGetUnifiedBookingStats().then((bookingStats) =>
      demoGetAdminStats().then((stats) => ({ ...stats, ...bookingStats })),
    );
  }
  return apiClient.get("/admin/stats").then((response) => response.data);
}

export function getAdminUsers() {
  if (isDemoMode) {
    return demoGetAdminUsers();
  }
  return apiClient.get("/admin/users").then((response) =>
    response.data.map((user) => normalizeUser(user)),
  );
}

export function updateAdminUserStatus(id, status) {
  if (isDemoMode) {
    return demoUpdateAdminUserStatus(id, status);
  }
  return apiClient.put(`/admin/users/${id}/status`, { status }).then((response) => normalizeUser(response.data));
}

export function getAdminBookings() {
  if (isDemoMode) {
    return demoGetAllUnifiedBookings().then((bookings) =>
      bookings.length ? bookings : demoGetAdminBookings(),
    );
  }
  return apiClient.get("/admin/bookings").then((response) => response.data);
}

export function getAdminProperties() {
  if (isDemoMode) {
    return demoGetAdminProperties();
  }
  return apiClient.get("/admin/properties").then((response) => response.data);
}

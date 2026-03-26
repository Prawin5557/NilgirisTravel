/**
 * Nilgiris Travel - User Data Normalizer
 * This ensures that regardless of whether data comes from a 
 * Live API or Demo Mode, the User object is always consistent.
 */
export function normalizeUser(user) {
  if (!user) return null;

  // 1. Standardize Roles into a lowercase array
  const roles = Array.isArray(user?.roles)
    ? user.roles.map((role) => String(role).toLowerCase())
    : [];

  // 2. Identify the Primary Role
  let role = "user"; // Default role

  if (roles.includes("admin")) {
    role = "admin";
  } else if (roles.includes("partner") || user?.accountType === "Business") {
    role = "partner";
  }

  // 3. Return a "Smart" User Object
  return {
    ...user,
    role,
    roles,
    // Convenience flags for "Perfect Wiring" in UI components
    isAdmin: role === "admin",
    isPartner: role === "partner",
    isUser: role === "user",
    // Ensure avatar fallback exists
    avatar: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=0ea5e9&color=fff`
  };
}
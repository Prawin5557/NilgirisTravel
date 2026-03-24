export function normalizeUser(user) {
  const roles = Array.isArray(user?.roles)
    ? user.roles.map((role) => String(role).toLowerCase())
    : [];

  let role = "user";

  if (roles.includes("admin")) {
    role = "admin";
  } else if (roles.includes("partner") || user?.accountType === "Business") {
    role = "partner";
  }

  return {
    ...user,
    role,
    roles,
  };
}

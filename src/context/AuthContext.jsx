import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from "react";
import { toast } from "sonner";

const AuthContext = createContext(null);

/**
 * Nilgiris Travel - Master Auth Hook
 * Wired to provide user data, tokens, and role checks globally.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export function AuthProvider({ children }) {
  // State Wiring
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);
  const [tokenExpired, setTokenExpired] = useState(false);

  // 1. BOOT WIRING: Validate session on app start
  useEffect(() => {
    const initializeAuth = () => {
      const savedToken = localStorage.getItem("token");
      const savedUser = localStorage.getItem("user");
      const expiryTime = localStorage.getItem("tokenExpiry");

      if (!savedToken || !savedUser) {
        setLoading(false);
        return;
      }

      // Check Expiry (24-hour logic)
      if (expiryTime && Date.now() > Number(expiryTime)) {
        handleSessionExpiry();
        return;
      }

      try {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
      } catch (err) {
        clearAuthData();
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  // 2. UNAUTHORIZED EVENT WIRING
  useEffect(() => {
    const handleUnauthorized = () => {
      clearAuthData();
      toast.error("Session expired. Please log in again.");
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  // 3. INTERNAL HELPERS
  const clearAuthData = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenExpiry");
    localStorage.removeItem("user");
    setUser(null);
    setToken(null);
  };

  const handleSessionExpiry = () => {
    clearAuthData();
    setTokenExpired(true);
    setLoading(false);
  };

  // 4. LOGIN WIRING
  const login = useCallback(({ token: newToken, user: authUser }) => {
    const expiryTime = Date.now() + 24 * 60 * 60 * 1000; // 24 Hours
    
    localStorage.setItem("token", newToken);
    localStorage.setItem("tokenExpiry", String(expiryTime));
    localStorage.setItem("user", JSON.stringify(authUser));
    
    setToken(newToken);
    setUser(authUser);
    setTokenExpired(false);
    
    toast.success(`Welcome back, ${authUser.name}!`, {
      description: `Logged in as ${authUser.role || 'Member'}`
    });
  }, []);

  // 5. LOGOUT WIRING
  const logout = useCallback(() => {
    clearAuthData();
    setTokenExpired(false);
    toast.info("Signed out successfully.");
    window.location.href = "/"; // Force clean redirect
  }, []);

  // 6. VALUE MEMOIZATION (Performance Wiring)
  // Ensures components only re-render when user data actually changes
  const value = useMemo(() => ({
    user,
    token,
    login,
    logout,
    loading,
    tokenExpired,
    isAuthenticated: !!user && !!token,
    isAdmin: user?.role === 'admin',
    isPartner: user?.role === 'partner',
    isUser: user?.role === 'user' || !user?.role
  }), [user, token, loading, tokenExpired, login, logout]);

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
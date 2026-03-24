import React, { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { usePersistentState } from "../hooks/usePersistentState";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export function AuthProvider({ children }) {
  const [user, setUser] = usePersistentState("user", null);
  const [loading, setLoading] = useState(true);
  const [tokenExpired, setTokenExpired] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    const expiryTime = localStorage.getItem("tokenExpiry");

    if (!savedToken || !savedUser) {
      setLoading(false);
      return;
    }

    if (expiryTime && Date.now() > Number(expiryTime)) {
      localStorage.removeItem("token");
      localStorage.removeItem("tokenExpiry");
      localStorage.removeItem("user");
      setUser(null);
      setTokenExpired(true);
      setLoading(false);
      return;
    }

    try {
      setUser(JSON.parse(savedUser));
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("tokenExpiry");
      localStorage.removeItem("user");
      setUser(null);
    }

    setLoading(false);
  }, [setUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setTokenExpired(false);
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [setUser]);

  const login = ({ token, user: authUser }) => {
    const expiryTime = Date.now() + 24 * 60 * 60 * 1000;
    localStorage.setItem("token", token);
    localStorage.setItem("tokenExpiry", String(expiryTime));
    setUser(authUser);
    setTokenExpired(false);
    toast.success(`Welcome back, ${authUser.name}!`);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenExpiry");
    localStorage.removeItem("user");
    setUser(null);
    setTokenExpired(false);
    toast.info("Logged out successfully");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user && !!localStorage.getItem("token"),
        loading,
        tokenExpired,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import { toast } from "sonner";

const WishlistContext = createContext(null);

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used within WishlistProvider");
  return context;
};

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. BOOT WIRING: Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("nt_wishlist");
    if (saved) {
      try {
        setWishlist(JSON.parse(saved));
      } catch (e) {
        console.error("Wishlist corrupted, resetting...");
        localStorage.removeItem("nt_wishlist");
      }
    }
    setLoading(false);
  }, []);

  // 2. CROSS-TAB SYNC WIRING
  // If user adds to wishlist in Tab A, Tab B updates automatically
  useEffect(() => {
    const syncWishlist = (e) => {
      if (e.key === "nt_wishlist") {
        setWishlist(JSON.parse(e.newValue || "[]"));
      }
    };
    window.addEventListener("storage", syncWishlist);
    return () => window.removeEventListener("storage", syncWishlist);
  }, []);

  // 3. PERSISTENCE WIRING
  useEffect(() => {
    if (!loading) {
      localStorage.setItem("nt_wishlist", JSON.stringify(wishlist));
    }
  }, [wishlist, loading]);

  const isInWishlist = useCallback((id) => wishlist.some(item => item.id === id), [wishlist]);

  const addToWishlist = useCallback((item) => {
    setWishlist(prev => {
      if (prev.some(i => i.id === item.id)) return prev;
      toast.success("Added to favorites", {
        description: `${item.title || item.name} is now in your wishlist.`
      });
      return [item, ...prev];
    });
  }, []);

  const removeFromWishlist = useCallback((id) => {
    setWishlist(prev => {
      const item = prev.find(i => i.id === id);
      toast.info("Removed from wishlist", {
        description: `${item?.title || 'Item'} has been removed.`
      });
      return prev.filter(i => i.id !== id);
    });
  }, []);

  const toggleWishlist = useCallback((item) => {
    if (isInWishlist(item.id)) {
      removeFromWishlist(item.id);
    } else {
      addToWishlist(item);
    }
  }, [isInWishlist, addToWishlist, removeFromWishlist]);

  const clearWishlist = useCallback(() => {
    setWishlist([]);
    localStorage.removeItem("nt_wishlist");
  }, []);

  // 4. PERFORMANCE WIRING
  const value = useMemo(() => ({
    wishlist,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    toggleWishlist,
    clearWishlist,
    count: wishlist.length,
    loading
  }), [wishlist, addToWishlist, removeFromWishlist, isInWishlist, toggleWishlist, clearWishlist, loading]);

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}
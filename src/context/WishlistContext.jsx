import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";

// Create Wishlist Context
const WishlistContext = createContext(null);

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }
  return context;
};

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("userWishlist");
      if (saved) {
        setWishlist(JSON.parse(saved));
      }
    } catch (error) {
      console.error("Failed to load wishlist", error);
    }
    setLoading(false);
  }, []);

  // Save to localStorage whenever wishlist changes
  useEffect(() => {
    if (!loading) {
      localStorage.setItem("userWishlist", JSON.stringify(wishlist));
    }
  }, [wishlist, loading]);

  const addToWishlist = (item) => {
    if (wishlist.find(w => w.id === item.id)) {
      toast.error("Already in your wishlist");
      return;
    }
    setWishlist([item, ...wishlist]);
    toast.success("Added to wishlist");
  };

  const removeFromWishlist = (id) => {
    setWishlist(wishlist.filter(item => item.id !== id));
    toast.success("Removed from wishlist");
  };

  const isInWishlist = (id) => {
    return wishlist.some(item => item.id === id);
  };

  const toggleWishlist = (item) => {
    if (isInWishlist(item.id)) {
      removeFromWishlist(item.id);
    } else {
      addToWishlist(item);
    }
  };

  const value = {
    wishlist,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    toggleWishlist,
    loading
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export default WishlistProvider;

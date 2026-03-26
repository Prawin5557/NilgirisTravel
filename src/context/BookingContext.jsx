import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { cancelUserBooking, getUserBookings } from "../services/bookingService";
import { useAuth } from "./AuthContext";
import { toast } from "sonner";

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 1. DATA FETCHING WIRING
  const refreshBookings = useCallback(async () => {
    if (!isAuthenticated) return;
    
    setLoading(true);
    try {
      const response = await getUserBookings();
      setBookings(response || []);
      setError("");
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to sync your bookings.";
      setError(msg);
      // Only toast if it's a real error, not just an empty list
      if (err.response?.status !== 404) toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshBookings();
  }, [refreshBookings, user?.id]);

  // 2. ADD BOOKING (Used by Billing Page)
  const addBooking = useCallback((newBooking) => {
    setBookings((prev) => [newBooking, ...prev]);
  }, []);

  // 3. CANCEL BOOKING (Used by Dashboard)
  const cancelBooking = async (bookingId) => {
    try {
      const updatedBooking = await cancelUserBooking(bookingId);
      
      // Update local state immediately for a "Perfect" feel
      setBookings((current) =>
        current.map((b) => (b.id === bookingId ? { ...b, status: "Cancelled" } : b))
      );
      
      toast.success("Booking cancelled successfully.");
      return updatedBooking;
    } catch (err) {
      toast.error("Could not cancel booking. Please contact support.");
      throw err;
    }
  };

  // Memoize context value for performance
  const value = useMemo(() => ({
    bookings,
    loading,
    error,
    addBooking,
    cancelBooking,
    refreshBookings
  }), [bookings, loading, error, addBooking, refreshBookings]);

  return (
    <BookingContext.Provider value={value}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) throw new Error("useBooking must be used within a BookingProvider");
  return context;
};
import React, { createContext, useContext, useEffect, useState } from "react";
import { cancelUserBooking, getUserBookings } from "../services/bookingService";
import { useAuth } from "./AuthContext";

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      setBookings([]);
      setLoading(false);
      setError("");
      return;
    }

    let active = true;

    const loadBookings = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await getUserBookings();
        if (active) {
          setBookings(response);
        }
      } catch (loadError) {
        if (active) {
          setBookings([]);
          setError(loadError.response?.data?.error || "Failed to load bookings.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadBookings();
    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.id]);

  const addBooking = (bookingData) => {
    setBookings((current) => [bookingData, ...current.filter((item) => item.id !== bookingData.id)]);
    return bookingData;
  };

  const removeBooking = async (bookingId) => {
    const cancelledBooking = await cancelUserBooking(bookingId);
    setBookings((current) =>
      current.map((booking) => (booking.id === bookingId ? cancelledBooking : booking)),
    );
    return cancelledBooking;
  };

  return (
    <BookingContext.Provider value={{ bookings, loading, error, addBooking, removeBooking, setBookings }}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error("useBooking must be used within a BookingProvider");
  }
  return context;
};

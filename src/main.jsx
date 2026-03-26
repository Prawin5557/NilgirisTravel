import React from "react";
import ReactDOM from "react-dom/client";
import Root from "./App";
import "./index.css";

// State Managers (The Wiring)
import { AuthProvider } from "./context/AuthContext";
import { BookingProvider } from "./context/BookingContext";
import { WishlistProvider } from "./context/WishlistContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <BookingProvider>
        <WishlistProvider>
          <Root />
        </WishlistProvider>
      </BookingProvider>
    </AuthProvider>
  </React.StrictMode>
);
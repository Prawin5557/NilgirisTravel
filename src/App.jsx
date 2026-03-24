import React, { useEffect, lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Toaster } from "sonner";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import { BookingProvider } from "./context/BookingContext";

const Home = lazy(() => import("./pages/Home"));
const Hotels = lazy(() => import("./pages/Hotels"));
const Packages = lazy(() => import("./pages/Packages"));
const Bus = lazy(() => import("./pages/Bus"));
const Cab = lazy(() => import("./pages/Cab"));
const Adventures = lazy(() => import("./pages/Adventures"));
const Details = lazy(() => import("./pages/Details"));
const Booking = lazy(() => import("./pages/Booking"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Settings = lazy(() => import("./pages/Settings"));
const MyBookings = lazy(() => import("./pages/MyBookings"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const PartnerDashboard = lazy(() => import("./pages/PartnerDashboard"));
const InfoPage = lazy(() => import("./pages/InfoPage"));

const GlobalScrollLine = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  return <motion.div className="fixed top-0 left-0 right-0 h-[3px] bg-blue-600 z-[110] origin-left" style={{ scaleX }} />;
};

const FullPageLoader = () => (
  <div className="fixed inset-0 flex flex-col items-center justify-center bg-white z-[99]">
    <div className="w-16 h-16 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin mb-4" />
    <span className="text-xl font-black tracking-tighter text-slate-900">Nilgiris<span className="text-blue-600">Travel</span></span>
  </div>
);

function AnimatedRoutes() {
  const location = useLocation();
  // We check for 'dashboard' to remove footer and top padding
  const isDashboard = location.pathname.includes('dashboard');

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.4 }}
        className={`flex flex-col min-h-screen ${isDashboard ? 'pt-0' : 'pt-40'} bg-[#F8FAFC]`}
      >
        <Suspense fallback={<div className="h-screen w-full bg-white" />}>
          <main className="flex-1">
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/hotels" element={<Hotels />} />
              <Route path="/packages" element={<Packages />} />
              <Route path="/bus" element={<Bus />} />
              <Route path="/cab" element={<Cab />} />
              <Route path="/adventures" element={<Adventures />} />
              <Route path="/details/:id" element={<Details />} />
              <Route path="/info/:slug" element={<InfoPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Protected User Routes */}
              <Route path="/booking" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
              <Route path="/billing" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} /> 
              <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} /> 

              {/* Role-Based Dashboards (Hyphenated paths to match Navbar) */}
              <Route path="/admin-dashboard" element={<ProtectedRoute allowedRole="admin"><AdminDashboard /></ProtectedRoute>} />
              <Route path="/partner-dashboard" element={<ProtectedRoute allowedRole="partner"><PartnerDashboard /></ProtectedRoute>} />
            </Routes>
          </main>
        </Suspense>
        {!isDashboard && <Footer />}
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  const location = useLocation();
  const isDashboard = location.pathname.includes('dashboard');

  return (
    <>
      <GlobalScrollLine />
      <Toaster position="top-center" richColors />
      {!isDashboard && <Navbar />}
      <Suspense fallback={<FullPageLoader />}><AnimatedRoutes /></Suspense>
    </>
  );
}

export default function Root() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <BookingProvider>
        <App />
      </BookingProvider>
    </Router>
  );
}

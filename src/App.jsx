import React, { useEffect, lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Toaster } from "sonner";

// Layout Components
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import ProtectedRoute from "./components/layout/ProtectedRoute";

// Lazy Loaded Pages (Optimized Wiring)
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

// Global UI Wiring: Progress Bar
const GlobalScrollLine = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  return <motion.div className="fixed top-0 left-0 right-0 h-1 bg-blue-600 z-[1000] origin-left" style={{ scaleX }} />;
};

// Global UI Wiring: Loader
const FullPageLoader = () => (
  <div className="fixed inset-0 flex flex-col items-center justify-center bg-white z-[9999]">
    <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mb-4" />
    <span className="text-xl font-black tracking-tighter text-slate-900">
      Nilgiris<span className="text-blue-600">Travel</span>
    </span>
  </div>
);

function AppContent() {
  const location = useLocation();
  
  // WIRING: Hide Layout for Auth pages or Dashboards for a focused UI
  const isDashboard = location.pathname.includes('dashboard');
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const hideLayout = isDashboard || isAuthPage;

  // WIRING: Reset scroll position when page changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      <GlobalScrollLine />
      <Toaster position="top-center" richColors closeButton />
      
      {/* Show Navbar only if not on Dashboard/Auth */}
      {!hideLayout && <Navbar />}

      <main className={`flex-1 ${!hideLayout ? 'pt-20 pb-10' : ''}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <Suspense fallback={<FullPageLoader />}>
              <Routes location={location}>
                {/* --- PUBLIC WIRES --- */}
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
                
                {/* --- USER WIRES (PROTECTED) --- */}
                <Route path="/booking" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
                <Route path="/billing" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} /> 
                <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} /> 

                {/* --- ROLE BASED DASHBOARDS --- */}
                <Route path="/admin-dashboard" element={<ProtectedRoute allowedRole="admin"><AdminDashboard /></ProtectedRoute>} />
                <Route path="/partner-dashboard" element={<ProtectedRoute allowedRole="partner"><PartnerDashboard /></ProtectedRoute>} />
                
                {/* 404 Catch-all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Show Footer only if not on Dashboard/Auth */}
      {!hideLayout && <Footer />}
    </div>
  );
}

export default function Root() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
       <AppContent />
    </Router>
  );
}
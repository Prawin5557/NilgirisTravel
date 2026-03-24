import React, { useState, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const ProtectedRoute = ({ children, allowedRole = null }) => {
  const location = useLocation();
  const { user, loading, isAuthenticated } = useAuth();
  const [isVerifying, setIsVerifying] = useState(true);

  // Wait for auth context to load, then show verification animation
  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        setIsVerifying(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [loading]);

  // Show loading state while auth context is initializing
  if (loading || isVerifying) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#F8FAFC]">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="relative">
            <div className="w-12 h-12 border-4 border-blue-100 rounded-full" />
            <div className="absolute top-0 w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <ShieldAlert className="absolute inset-0 m-auto text-blue-600" size={18} />
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            Verifying Access...
          </p>
        </motion.div>
      </div>
    );
  }

  // After auth is loaded, check token
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role if specified
  if (allowedRole && user?.role !== allowedRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <ShieldAlert className="mx-auto mb-4 text-red-600" size={48} />
          <h1 className="text-2xl font-black text-slate-900 mb-2">Access Denied</h1>
          <p className="text-slate-500 font-medium mb-6">
            You don't have permission to access this page. Required role: <span className="font-black text-slate-900">{allowedRole}</span>
          </p>
          <a
            href="/"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-xl font-black text-sm hover:bg-blue-700 transition-all"
          >
            Return to Home
          </a>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
};

export default ProtectedRoute;

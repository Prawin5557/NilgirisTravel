import React, { useState, useEffect } from "react";
import { Navigate, useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldAlert, ShieldCheck, Lock, ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

/**
 * ProtectedRoute - The Security Gatekeeper
 * Wires authentication and role-based access for the entire app.
 */
const ProtectedRoute = ({ children, allowedRole = null }) => {
  const location = useLocation();
  const { user, loading, isAuthenticated } = useAuth();
  const [isVerifying, setIsVerifying] = useState(true);

  // 1. VERIFICATION WIRING: Adds a premium "scan" feel before allowing entry
  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        setIsVerifying(false);
      }, 400); // Optimized for speed
      return () => clearTimeout(timer);
    }
  }, [loading]);

  // 2. LOADING STATE: Shown while checking localStorage/API for user session
  if (loading || isVerifying) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center bg-[#F8FAFC]">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center gap-5"
        >
          <div className="relative flex items-center justify-center">
            {/* Outer spinning ring */}
            <div className="w-16 h-16 border-4 border-slate-100 rounded-full" />
            <div className="absolute top-0 w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            
            {/* Inner pulsing shield */}
            <motion.div 
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="absolute bg-blue-50 p-3 rounded-full"
            >
              <ShieldCheck className="text-blue-600" size={24} />
            </motion.div>
          </div>
          
          <div className="text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600 mb-1">
              Security Protocol
            </p>
            <p className="text-sm font-bold text-slate-400">
              Verifying your identity...
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  // 3. AUTHENTICATION WIRING: Kick to login if not signed in
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 4. ROLE WIRING: Access Denied view if role doesn't match
  if (allowedRole && user?.role !== allowedRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white rounded-[3rem] p-10 text-center shadow-2xl shadow-slate-200 border border-slate-100"
        >
          <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock size={36} />
          </div>
          
          <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Access Restricted</h1>
          <p className="text-slate-500 font-medium mb-8 leading-relaxed">
            This section is reserved for <span className="text-slate-900 font-bold capitalize">{allowedRole}s</span>. 
            Your current account level is: <span className="text-blue-600 font-bold capitalize">{user.role || 'Member'}</span>.
          </p>
          
          <div className="space-y-3">
            <Link
              to="/"
              className="flex items-center justify-center gap-2 w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-blue-600 transition-all shadow-xl active:scale-95"
            >
              <ArrowLeft size={16} /> Return to Home
            </Link>
            
            <Link
              to="/settings"
              className="block w-full py-4 text-slate-400 font-bold text-sm hover:text-slate-600 transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // 5. SUCCESS: Return the requested page
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
};

export default ProtectedRoute;
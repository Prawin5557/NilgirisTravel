import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link, useLocation, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginUser } from "../services/authService";
import { 
  Mail, Lock, Eye, EyeOff, ArrowRight, 
  ShieldCheck, User, Briefcase 
} from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const [role, setRole] = useState("user"); // 'user' or 'partner'
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    if (user.role === "admin") {
      navigate("/admin-dashboard", { replace: true });
      return;
    }

    if (user.role === "partner") {
      navigate("/partner-dashboard", { replace: true });
      return;
    }

    navigate(location.state?.from?.pathname || "/", { replace: true });
  }, [isAuthenticated, location.state, navigate, user]);

  const [searchParams] = useSearchParams();

  useEffect(() => {
    const demoRole = searchParams.get("demo");
    if (!demoRole) return;

    const demoData = {
      user: { email: "user@nilgiris.com", password: "user123" },
      partner: { email: "partner@nilgiris.com", password: "partner123" },
      admin: { email: "admin@gmail.com", password: "admin123" },
    };

    if (demoData[demoRole]) {
      setRole(demoRole);
      setForm({ email: demoData[demoRole].email, password: demoData[demoRole].password });
    }
  }, [searchParams]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // Validate inputs
      if (!form.email || !form.password) {
        toast.error("Please fill in all fields");
        setIsLoading(false);
        return;
      }

      const authResult = await loginUser({
        email: form.email,
        password: form.password,
      });

      const { token, user } = authResult;

      if (role === "partner" && user.role !== "partner" && user.role !== "admin") {
        toast.error("This account is not a partner account");
        setIsLoading(false);
        return;
      }

      if (role === "admin" && user.role !== "admin") {
        toast.error("This account is not an admin account");
        setIsLoading(false);
        return;
      }

      login({ token, user });
      
      // Redirect based on role
      if (user.role === 'admin') {
        navigate("/admin-dashboard");
      } else if (user.role === 'partner') {
        navigate("/partner-dashboard");
      } else {
        navigate(location.state?.from?.pathname || "/");
      }
      
    } catch (err) {
      const fallback = "Login failed. Please try again.";
      const uiMessage =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        (err?.message && err.message !== "" ? err.message : null) ||
        fallback;

      toast.error(uiMessage || fallback);

      if (err.code === "ERR_NETWORK") {
        console.warn("Login service is unavailable", err);
      } else if (err?.response?.status === 500) {
        console.warn("Server error on login", err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans selection:bg-blue-100">
      
      {/* --- LEFT SIDE: THE EXPERIENCE --- */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-900">
        <motion.img 
          initial={{ scale: 1.15 }} animate={{ scale: 1 }}
          transition={{ duration: 20, repeat: Infinity, repeatType: "reverse" }}
          src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=2000" 
          className="absolute inset-0 w-full h-full object-cover opacity-50"
          alt="Nilgiris"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 via-slate-900/60 to-slate-900" />
        
        <div className="relative z-10 p-20 flex flex-col justify-center w-full">
          <div className="max-w-md">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-12 h-1 bg-blue-500 mb-8" />
            <h1 className="text-5xl font-black text-white leading-tight mb-6">
              {role === 'user' ? "Your journey continues here." : "Empower your business."}
            </h1>
            <p className="text-slate-300 text-lg font-medium">
              {role === 'user' 
                ? "Sign in to access your bookings and exclusive traveler rates." 
                : "Manage your listings, track earnings, and grow your Nilgiris reach."}
            </p>
          </div>
        </div>
      </div>

      {/* --- RIGHT SIDE: LOGIN FORM --- */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 md:p-16 bg-[#fcfcfd]">
        <div className="w-full max-w-md">
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-4xl font-black text-slate-900 mb-2">Sign In</h2>
            <p className="text-slate-500 font-medium">Welcome back to Nilgiris Travel.</p>
          </div>

          {/* --- ROLE SELECTOR (TRAVELER & PARTNER ONLY) --- */}
          <div className="flex bg-slate-100 p-1 rounded-2xl mb-8 relative">
            <button 
              onClick={() => setRole("user")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest z-10 transition-colors ${role === 'user' ? 'text-blue-600' : 'text-slate-500'}`}
            >
              <User size={14} /> Traveler
            </button>
            <button 
              onClick={() => setRole("partner")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest z-10 transition-colors ${role === 'partner' ? 'text-blue-600' : 'text-slate-500'}`}
            >
              <Briefcase size={14} /> Partner
            </button>
            <button 
              onClick={() => setRole("admin")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest z-10 transition-colors ${role === 'admin' ? 'text-emerald-600' : 'text-slate-500'}`}
            >
              <ShieldCheck size={14} /> Admin
            </button>
            
            {/* Sliding Background Pill */}
            <motion.div 
              className="absolute top-1 bottom-1 bg-white rounded-xl shadow-sm border border-slate-200/50 pointer-events-none"
              initial={false}
              animate={{ 
                left: role === 'user' ? '0.25rem' : role === 'partner' ? 'calc(33.333% + 0.25rem)' : 'calc(66.666% + 0.25rem)',
                width: 'calc(33.333% - 4px)' 
              }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="group relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                <Mail size={18} />
              </div>
              <input 
                type="email" 
                placeholder="Email Address" 
                value={form.email}
                required 
                className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-slate-800"
                onChange={(e) => setForm({ ...form, email: e.target.value })} 
              />
            </div>

            <div className="group relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                <Lock size={18} />
              </div>
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Password" 
                value={form.password}
                required 
                className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-12 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-slate-800"
                onChange={(e) => setForm({ ...form, password: e.target.value })} 
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)} 
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600"
              >
                {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
              </button>
            </div>

            <motion.button 
              whileTap={{ scale: 0.98 }}
              disabled={isLoading} 
              className="w-full py-4 rounded-2xl font-black text-white bg-slate-900 hover:bg-blue-600 disabled:bg-slate-400 disabled:cursor-not-allowed shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-3"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign In as {role === 'user' ? 'Traveler' : role === 'partner' ? 'Partner' : 'Admin'}
                  <ArrowRight size={20} />
                </>
              )}
            </motion.button>
          </form>

          <div className="space-y-4 rounded-2xl border border-blue-100 bg-blue-50 p-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-blue-600">Quick Demo Access</h3>
            <p className="text-xs text-blue-700">Use these credentials for instant preview (no backend required).</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                onClick={() => {
                  setRole('user');
                  setForm({ email: 'user@nilgiris.com', password: 'user123' });
                }}
                className="rounded-xl bg-white px-3 py-2 text-xs font-black text-blue-600 shadow-sm hover:bg-blue-100"
              >Traveler</button>
              <button
                onClick={() => {
                  setRole('partner');
                  setForm({ email: 'partner@nilgiris.com', password: 'partner123' });
                }}
                className="rounded-xl bg-white px-3 py-2 text-xs font-black text-blue-600 shadow-sm hover:bg-blue-100"
              >Partner</button>
              <button
                onClick={() => {
                  setRole('admin');
                  setForm({ email: 'admin@gmail.com', password: 'admin123' });
                }}
                className="rounded-xl bg-white px-3 py-2 text-xs font-black text-emerald-600 shadow-sm hover:bg-emerald-100"
              >Admin</button>
            </div>
            <div className="mt-3 pt-3 border-t border-blue-100 rounded-2xl bg-emerald-50 p-3">
              <p className="text-[10px] font-black text-emerald-600 mb-2">Admin Access:</p>
              <p className="text-[10px] text-emerald-700">Email: <span className="font-bold">admin@gmail.com</span></p>
              <p className="text-[10px] text-emerald-700">Password: <span className="font-bold">admin123</span></p>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-slate-100 flex flex-col items-center gap-4">
            <p className="text-slate-500 font-medium text-center">
              Don't have an account? 
              <Link to="/register" className="ml-2 text-blue-600 font-black hover:underline underline-offset-4">
                Get Started
              </Link>
            </p>
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
              <ShieldCheck size={14} /> Secured by Nilgiris Systems
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

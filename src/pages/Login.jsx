import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link, useLocation } from "react-router-dom";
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

      const response = await loginUser({
        email: form.email,
        password: form.password,
      });

      const { token, user } = response.data;

      if (role === "partner" && user.role !== "partner" && user.role !== "admin") {
        toast.error("This account is not a partner account");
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
      if (err.code === "ERR_NETWORK") {
        toast.error("Login service is unavailable. Please try again.");
      } else if (err.response?.status === 500) {
        toast.error("Login service failed on the server. Check backend database and server configuration.");
      } else if (err.response?.status === 401) {
        toast.error("Invalid email or password");
      } else if (err.response?.status === 403) {
        toast.error("Account is locked or disabled");
      } else {
        toast.error(err.response?.data?.error || err.response?.data?.message || "Login failed. Please try again.");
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

          {/* --- ROLE SELECTOR (PREMIUM TABS) --- */}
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
            
            {/* Sliding Background Pill */}
            <motion.div 
              className="absolute top-1 bottom-1 left-1 bg-white rounded-xl shadow-sm border border-slate-200/50"
              initial={false}
              animate={{ 
                x: role === 'user' ? '0%' : '100%',
                width: 'calc(50% - 4px)' 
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
              className="w-full py-4 rounded-2xl font-black text-white bg-slate-900 hover:bg-blue-600 shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-3"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Sign In as {role === 'user' ? 'Traveler' : 'Partner'} <ArrowRight size={20} /></>
              )}
            </motion.button>
          </form>

          <div className="mt-10 pt-8 border-t border-slate-100 flex flex-col items-center gap-4">
            <p className="text-slate-500 font-medium">
              New to {role === 'partner' ? 'Business' : 'Nilgiris'}? 
              <Link to="/register" className="ml-2 text-blue-600 font-black hover:underline underline-offset-4">
                Create Account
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

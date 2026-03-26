import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link, useLocation, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginUser } from "../services/authService";
import { 
  Mail, Lock, Eye, EyeOff, ArrowRight, 
  ShieldCheck, User, Briefcase, ChevronLeft, Sparkles 
} from "lucide-react";
import { toast } from "sonner";
import { validators } from "../utils/validators"; // WIRING: Using unified validation

export default function Login() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // --- STATE ---
  const [role, setRole] = useState("user"); 
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // 1. AUTH GUARD WIRING: Redirect users who are already logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      let target = "/";
      if (user.isAdmin) target = "/admin-dashboard";
      else if (user.isPartner) target = "/partner-dashboard";
      else target = location.state?.from?.pathname || "/";

      navigate(target, { replace: true });
    }
  }, [isAuthenticated, user, navigate, location]);

  // 2. DEMO WIRING: Auto-fill via URL or Buttons
  useEffect(() => {
    const demoRole = searchParams.get("demo");
    if (demoRole) handleDemoFill(demoRole);
  }, [searchParams]);

  const handleDemoFill = (selectedRole) => {
    const credentials = {
      user: { email: "user@nilgiris.com", password: "user123" },
      partner: { email: "partner@nilgiris.com", password: "partner123" },
      admin: { email: "admin@gmail.com", password: "admin123" },
    };
    if (credentials[selectedRole]) {
      setRole(selectedRole);
      setForm(credentials[selectedRole]);
      toast.success(`Credentials for ${selectedRole} loaded`, {
        description: "Click the sign-in button to continue."
      });
    }
  };

  // 3. LOGIN LOGIC WIRING
  const handleLogin = async (e) => {
    e.preventDefault();
    
    // Validation Wiring
    const emailCheck = validators.email(form.email);
    if (!emailCheck.valid) return toast.error(emailCheck.message);
    if (!form.password) return toast.error("Please enter your password.");

    setIsLoading(true);
    try {
      const result = await loginUser({
        email: emailCheck.value,
        password: form.password,
      });

      // Role Logic Wiring: Prevent UI confusion during demo
      if (role === "admin" && !result.user.isAdmin) {
        throw new Error("Access Denied: Account does not have Administrator privileges.");
      }
      if (role === "partner" && !result.user.isPartner && !result.user.isAdmin) {
        throw new Error("Access Denied: Business Partner credentials required.");
      }

      login(result); // Update global state
      toast.success(`Access Granted`, { description: `Welcome back, ${result.user.name}` });
      
    } catch (err) {
      toast.error(err.message || "Authentication failed. Check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] font-sans selection:bg-blue-600 selection:text-white">
      
      {/* --- LEFT SIDE: THE VISTA --- */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-900">
        <motion.div 
          initial={{ scale: 1.1 }} animate={{ scale: 1 }}
          transition={{ duration: 2.5, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <img 
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=2000" 
            className="w-full h-full object-cover opacity-40 animate-ken-burns"
            alt="Nilgiris Mountains"
          />
        </motion.div>
        
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent" />
        
        <div className="relative z-10 p-20 flex flex-col justify-between h-full w-full">
          <Link to="/" className="flex items-center gap-3 text-white group">
            <div className="bg-blue-600 text-white w-12 h-12 flex items-center justify-center rounded-2xl font-black text-xl shadow-xl group-hover:rotate-12 transition-transform">NT</div>
            <span className="text-2xl font-black tracking-tighter uppercase">Nilgiris Travel</span>
          </Link>

          <div className="max-w-md">
            <AnimatePresence mode="wait">
              <motion.div 
                key={role}
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                <h1 className="text-6xl font-black text-white leading-tight tracking-tighter">
                  {role === 'user' ? "Escape into the Blue Mist." : 
                   role === 'partner' ? "Scale your Hospitality." : "Enterprise Core Access."}
                </h1>
                <p className="text-slate-300 text-lg font-medium leading-relaxed opacity-80">
                  {role === 'user' ? "Access members-only rates and manage your mountain getaways from one unified dashboard." : 
                   role === 'partner' ? "The master control center for your stays, transport, and real-time guest analytics." : 
                   "Authorized personnel only. Secure administrative bridge for platform-wide operations."}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex justify-between items-center text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">
            <span>© {new Date().getFullYear()} NILGIRIS TRAVEL</span>
            <div className="flex items-center gap-2 border border-slate-700 px-4 py-2 rounded-full">
              <ShieldCheck size={12} className="text-blue-500" /> SECURE SESSION
            </div>
          </div>
        </div>
      </div>

      {/* --- RIGHT SIDE: LOGIN HUB --- */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md">
          
          <button 
            onClick={() => navigate("/")}
            className="mb-10 flex items-center gap-2 text-slate-400 hover:text-blue-600 font-black text-[10px] uppercase tracking-widest transition-all group"
          >
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Explore
          </button>

          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">Sign In</h2>
            <p className="text-slate-500 font-medium">Identify yourself to continue the journey.</p>
          </div>

          {/* ROLE SELECTOR: SLIDING PILL */}
          <div className="flex bg-slate-200/50 p-1 rounded-2xl mb-8 relative border border-slate-200 shadow-inner">
            {['user', 'partner', 'admin'].map((r) => (
              <button 
                key={r}
                onClick={() => setRole(r)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest z-10 transition-all duration-300 ${role === r ? 'text-blue-700' : 'text-slate-500'}`}
              >
                {r === 'user' && <User size={14} />}
                {r === 'partner' && <Briefcase size={14} />}
                {r === 'admin' && <ShieldCheck size={14} />}
                {r}
              </button>
            ))}
            
            <motion.div 
              className="absolute top-1 bottom-1 bg-white rounded-xl shadow-md border border-slate-100 pointer-events-none"
              animate={{ 
                left: role === 'user' ? '4px' : role === 'partner' ? 'calc(33.33% + 2px)' : 'calc(66.66% + 1px)',
                width: 'calc(33.33% - 4px)' 
              }}
              transition={{ type: "spring", stiffness: 400, damping: 35 }}
            />
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="group relative">
              <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
              <input 
                type="email" 
                placeholder="Email Address" 
                value={form.email}
                className="w-full bg-white border border-slate-200 rounded-2xl py-4.5 pl-14 pr-4 text-sm font-bold text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all"
                onChange={(e) => setForm({ ...form, email: e.target.value })} 
                required
              />
            </div>

            <div className="group relative">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Password" 
                value={form.password}
                className="w-full bg-white border border-slate-200 rounded-2xl py-4.5 pl-14 pr-14 text-sm font-bold text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all"
                onChange={(e) => setForm({ ...form, password: e.target.value })} 
                required
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)} 
                className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
              >
                {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
              </button>
            </div>

            <div className="flex justify-end pt-1">
              <button type="button" className="text-[10px] font-black uppercase tracking-widest text-blue-600 hover:underline decoration-2 underline-offset-4">Reset Credentials?</button>
            </div>

            <button 
              disabled={isLoading} 
              className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs tracking-[0.25em] uppercase shadow-xl shadow-slate-200 hover:bg-blue-600 disabled:bg-slate-300 transition-all active:scale-95 flex items-center justify-center gap-3 group"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Sign in to {role} <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>
          </form>

          {/* QUICK DEMO ACCESS PANEL */}
          <div className="mt-10 p-6 bg-blue-50 rounded-[2.5rem] border border-blue-100 shadow-sm">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-blue-600 mb-5 flex items-center gap-2">
              <Sparkles size={14} className="fill-blue-600" /> One-Click Simulation
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {['user', 'partner', 'admin'].map(r => (
                <button 
                  key={r}
                  onClick={() => handleDemoFill(r)}
                  className="bg-white py-3 rounded-xl text-[9px] font-black uppercase tracking-widest text-blue-700 shadow-sm border border-blue-100 hover:bg-blue-600 hover:text-white transition-all active:scale-95"
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 text-center">
            <p className="text-slate-500 font-medium text-sm">
              Don't have an account? 
              <Link to="/register" className="ml-2 text-blue-600 font-black hover:underline underline-offset-4 decoration-2">
                Join the Network
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
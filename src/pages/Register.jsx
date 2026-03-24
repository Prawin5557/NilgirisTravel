import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { User, Mail, Lock, Eye, EyeOff, CheckCircle2, ArrowRight } from "lucide-react";
import { registerUser } from "../services/authService";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [role, setRole] = useState("user"); // 'user' or 'partner'
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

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

    navigate("/", { replace: true });
  }, [isAuthenticated, navigate, user]);

  const handleRegister = async (e) => {
    e.preventDefault();
    
    if (!form.name || !form.email || !form.phone || !form.password) {
      toast.error("Please fill all fields");
      return;
    }
    
    setIsLoading(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        accountType: role === "partner" ? "Business" : "Customer",
      };
      
      await registerUser(payload);
      toast.success("Registration successful! Please login.");
      navigate("/login");
    } catch (error) {
      const message =
        error.response?.status === 500
          ? "Registration service failed on the server. Check backend database and server configuration."
          : error.response?.data?.error || error.response?.data?.message || error.message || "Registration failed";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans selection:bg-blue-100">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-900">
        <motion.img 
          initial={{ scale: 1.1 }} animate={{ scale: 1 }}
          transition={{ duration: 10, repeat: Infinity, repeatType: "reverse" }}
          src="https://images.unsplash.com/photo-1506461883276-594a12b11cf3?q=80&w=2000" 
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent" />
        <div className="relative z-10 p-20 flex flex-col justify-center w-full">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-12 h-1 bg-blue-500 mb-8" />
          <h1 className="text-5xl font-black text-white leading-tight mb-6">Grow your business <br/> in the <span className="text-blue-500">Nilgiris.</span></h1>
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-white/90"><CheckCircle2 size={18} className="text-blue-400" /><span className="text-sm font-semibold">List your properties or services</span></div>
            <div className="flex items-center gap-3 text-white/90"><CheckCircle2 size={18} className="text-blue-400" /><span className="text-sm font-semibold">Reach 100k+ monthly travelers</span></div>
            <div className="flex items-center gap-3 text-white/90"><CheckCircle2 size={18} className="text-blue-400" /><span className="text-sm font-semibold">Real-time booking management</span></div>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 md:p-16 bg-[#fcfcfd]">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-4xl font-black text-slate-900 mb-2">Join Nilgiris Travel</h2>
            <p className="text-slate-500 font-medium">Choose your account type to get started.</p>
          </div>

          {/* ROLE SELECTOR */}
          <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8">
            <button 
              onClick={() => setRole("user")}
              className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${role === 'user' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
            >
              Traveler
            </button>
            <button 
              onClick={() => setRole("partner")}
              className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${role === 'partner' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
            >
              Business Partner
            </button>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <AnimatePresence mode="wait">
              {role === "partner" && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                  className="mb-6 space-y-4"
                >
                  <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-slate-400">Partner account</label>
                  <div className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700">
                    Business partners can create hotel listings after approval from the dashboard.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="group relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors"><User size={18} /></div>
              <input 
                type="text" 
                placeholder="Full Name" 
                value={form.name}
                required 
                className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-slate-800" 
                onChange={(e) => setForm({...form, name: e.target.value})} 
              />
            </div>

            <div className="group relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors"><Mail size={18} /></div>
              <input 
                type="email" 
                placeholder="Email Address" 
                value={form.email}
                required 
                className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-slate-800" 
                onChange={(e) => setForm({...form, email: e.target.value})} 
              />
            </div>

            <div className="group relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors"><User size={18} /></div>
              <input 
                type="tel" 
                placeholder="Phone Number (10 digits)" 
                value={form.phone}
                pattern="[0-9]{10}"
                required 
                className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-slate-800" 
                onChange={(e) => setForm({...form, phone: e.target.value})} 
              />
            </div>

            <div className="group relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors"><Lock size={18} /></div>
              <input 
                type={showPass ? "text" : "password"} 
                placeholder="Password (min 6 characters)" 
                value={form.password}
                minLength="6"
                required 
                className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-12 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-slate-800" 
                onChange={(e) => setForm({...form, password: e.target.value})} 
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors">{showPass ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
            </div>
            <p className="ml-2 text-[10px] font-bold text-slate-400">Password must be at least 6 characters</p>

            <motion.button 
              whileTap={{ scale: 0.98 }}
              disabled={isLoading} 
              type="submit"
              className="w-full py-4 rounded-2xl font-black text-white bg-slate-900 hover:bg-blue-600 disabled:bg-slate-400 disabled:cursor-not-allowed shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-3"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Register Now
                  <ArrowRight size={18} />
                </>
              )}
            </motion.button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col items-center gap-3 text-center">
            <p className="text-slate-500 font-medium">
              Already have an account? 
              <Link to="/login" className="ml-2 text-blue-600 font-black hover:underline underline-offset-4">
                Sign In
              </Link>
            </p>
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
              <CheckCircle2 size={14} /> Secured by Nilgiris Systems
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

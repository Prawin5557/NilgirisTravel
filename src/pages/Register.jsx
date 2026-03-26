import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, Mail, Lock, Eye, EyeOff, 
  CheckCircle2, ArrowRight, Phone, 
  ChevronLeft, Briefcase, Sparkles, ShieldCheck 
} from "lucide-react";
import { registerUser } from "../services/authService";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { validators } from "../utils/validators";

export default function Register() {
  const [role, setRole] = useState("user"); // 'user' (Traveler) or 'partner' (Business)
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  // 1. AUTH WIRING: Prevent authenticated users from accessing this page
  useEffect(() => {
    if (isAuthenticated && user) {
      const target = user.isAdmin ? "/admin-dashboard" : user.isPartner ? "/partner-dashboard" : "/";
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  // 2. REGISTRATION HANDLER
  const handleRegister = async (e) => {
    e.preventDefault();
    
    // Unified Validation Engine Wiring
    const nameCheck = validators.name(form.name);
    const emailCheck = validators.email(form.email);
    const phoneCheck = validators.phone(form.phone);
    const passCheck = validators.password(form.password);

    if (!nameCheck.valid) return toast.error(nameCheck.message);
    if (!emailCheck.valid) return toast.error(emailCheck.message);
    if (!phoneCheck.valid) return toast.error(phoneCheck.message);
    if (!passCheck.valid) return toast.error(passCheck.message);
    
    setIsLoading(true);
    try {
      const payload = {
        name: validators.sanitize(form.name),
        email: emailCheck.value,
        phone: phoneCheck.value,
        password: form.password,
        accountType: role === "partner" ? "Business" : "Customer",
      };
      
      await registerUser(payload);
      toast.success("Welcome aboard!", {
        description: "Your Nilgiris Travel account is ready. Please sign in."
      });
      navigate("/login");
    } catch (error) {
      const message = error.response?.data?.message || error.message || "Registration failed";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans selection:bg-blue-100">
      
      {/* --- LEFT SIDE: BRAND EXPERIENCE --- */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-900">
        <AnimatePresence mode="wait">
          <motion.img 
            key={role}
            initial={{ opacity: 0, scale: 1.1 }} 
            animate={{ opacity: 0.5, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            src={role === 'user' 
              ? "https://images.unsplash.com/photo-1506461883276-594a12b11cf3?q=80&w=2000" 
              : "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?q=80&w=2000"} 
            className="absolute inset-0 w-full h-full object-cover"
            alt="Nilgiris Vista"
          />
        </AnimatePresence>
        
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent" />
        
        <div className="relative z-10 p-20 flex flex-col justify-center h-full w-full">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-12 h-1 bg-blue-500 mb-8" />
          
          <motion.div
            key={role}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-6xl font-black text-white leading-tight mb-8">
              {role === 'user' ? "Start your mountain story." : "Grow your business in the Nilgiris."}
            </h1>
            
            <div className="space-y-6">
              {[
                role === 'user' ? "Access 500+ verified mountain stays" : "List your properties to 100k+ travelers",
                role === 'user' ? "Book cabs & buses with zero hidden fees" : "Real-time dashboard & booking tracking",
                "24/7 Priority support for all members"
              ].map((text, i) => (
                <div key={i} className="flex items-center gap-4 text-white/90">
                  <div className="bg-blue-600/20 p-1.5 rounded-full border border-blue-500/30">
                    <CheckCircle2 size={18} className="text-blue-400" />
                  </div>
                  <span className="text-sm font-bold tracking-wide">{text}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="absolute bottom-10 left-20 flex items-center gap-6 text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">
             <span>© {new Date().getFullYear()} NILGIRIS TRAVEL</span>
             <span className="flex items-center gap-1.5"><ShieldCheck size={14} /> Encrypted Session</span>
          </div>
        </div>
      </div>

      {/* --- RIGHT SIDE: REGISTER FORM --- */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 bg-[#F8FAFC]">
        <div className="w-full max-w-md">
          
          <button 
            onClick={() => navigate("/login")}
            className="mb-8 flex items-center gap-2 text-slate-400 hover:text-blue-600 font-bold text-sm transition-colors group"
          >
            <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Back to Sign In
          </button>

          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">Join the Community</h2>
            <p className="text-slate-500 font-medium">Select your account type to get started.</p>
          </div>

          {/* ROLE SELECTOR WIRING (SLIDING PILL) */}
          <div className="flex bg-slate-200/50 p-1 rounded-2xl mb-10 relative border border-slate-200">
            <button 
              onClick={() => setRole("user")}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest z-10 transition-all duration-300 ${role === 'user' ? 'text-blue-700' : 'text-slate-500'}`}
            >
              <User size={14} /> Traveler
            </button>
            <button 
              onClick={() => setRole("partner")}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest z-10 transition-all duration-300 ${role === 'partner' ? 'text-blue-700' : 'text-slate-500'}`}
            >
              <Briefcase size={14} /> Business
            </button>
            
            <motion.div 
              className="absolute top-1 bottom-1 bg-white rounded-xl shadow-md border border-slate-100 pointer-events-none"
              animate={{ 
                left: role === 'user' ? '4px' : 'calc(50% + 2px)',
                width: 'calc(50% - 6px)' 
              }}
              transition={{ type: "spring", stiffness: 400, damping: 35 }}
            />
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <InputGroup icon={<User size={18}/>} placeholder="Full Name" value={form.name} onChange={(val) => setForm({...form, name: val})} />
            <InputGroup icon={<Mail size={18}/>} placeholder="Email Address" type="email" value={form.email} onChange={(val) => setForm({...form, email: val})} />
            <InputGroup icon={<Phone size={18}/>} placeholder="Phone Number" type="tel" value={form.phone} onChange={(val) => setForm({...form, phone: val})} />
            
            <div className="group relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
              <input 
                type={showPass ? "text" : "password"} 
                placeholder="Create Password" 
                value={form.password}
                className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-12 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold text-slate-800" 
                onChange={(e) => setForm({...form, password: e.target.value})} 
                required
              />
              <button 
                type="button" 
                onClick={() => setShowPass(!showPass)} 
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
              >
                {showPass ? <EyeOff size={18}/> : <Eye size={18}/>}
              </button>
            </div>

            <div className="flex items-center gap-2 px-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <Sparkles size={12} className="text-blue-500" />
              Minimum 6 characters required
            </div>

            <motion.button 
              whileTap={{ scale: 0.98 }}
              disabled={isLoading} 
              type="submit"
              className="w-full py-4.5 rounded-2xl font-black text-white bg-slate-900 hover:bg-blue-600 disabled:bg-slate-300 transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-3 mt-6"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>CREATE MY ACCOUNT <ArrowRight size={18} /></>
              )}
            </motion.button>
          </form>

          <div className="mt-10 pt-8 border-t border-slate-200 text-center">
            <p className="text-slate-500 font-medium text-sm">
              Already have an account? 
              <Link to="/login" className="ml-2 text-blue-600 font-black hover:underline underline-offset-4 decoration-2">
                Sign In Instead
              </Link>
            </p>
            <p className="mt-6 text-[10px] text-slate-400 leading-relaxed max-w-[280px] mx-auto">
              By creating an account, you agree to our <span className="underline cursor-pointer">Terms of Service</span> and <span className="underline cursor-pointer">Privacy Policy</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Reusable Input Sub-component for cleaner "Wiring"
function InputGroup({ icon, placeholder, type = "text", value, onChange }) {
  return (
    <div className="group relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
        {icon}
      </div>
      <input 
        type={type} 
        placeholder={placeholder} 
        value={value}
        className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold text-slate-800 placeholder:text-slate-300 placeholder:font-bold" 
        onChange={(e) => onChange(e.target.value)} 
        required
      />
    </div>
  );
}
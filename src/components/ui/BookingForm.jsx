import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Mail, Phone, CheckCircle2, ShieldCheck, AlertCircle, Sparkles } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { validators } from "../../utils/validators"; // WIRING: Using your specialized validator engine
import { toast } from "sonner";

export default function BookingForm({ initialValues, onSubmit = () => {} }) {
  const { user, isAuthenticated } = useAuth();
  
  // 1. STATE WIRING: Initialize with Auth data if available
  const [form, setForm] = useState({
    name: initialValues?.name || user?.name || "",
    email: initialValues?.email || user?.email || "",
    phone: initialValues?.phone || user?.phone || ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  // Auto-fill if user logs in while on this page
  useEffect(() => {
    if (isAuthenticated && user && !form.name) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || ""
      });
    }
  }, [user, isAuthenticated]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError(""); 
  };

  // 2. VALIDATION WIRING
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    // Using the Unified Validator Logic
    const nameCheck = validators.name(form.name);
    const emailCheck = validators.email(form.email);
    const phoneCheck = validators.phone(form.phone);

    if (!nameCheck.valid) {
      setError(nameCheck.message);
      return;
    }
    if (!emailCheck.valid) {
      setError(emailCheck.message);
      return;
    }
    if (!phoneCheck.valid) {
      setError(phoneCheck.message);
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate API verification
      await new Promise((resolve) => setTimeout(resolve, 1200));
      
      setIsSubmitting(false);
      setIsSuccess(true);
      
      // Pass the cleaned data back to parent (e.g., Billing page)
      onSubmit({
        name: nameCheck.value,
        email: emailCheck.value,
        phone: phoneCheck.value
      });

      toast.success("Details verified and saved");
    } catch (err) {
      setError("Verification failed. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {!isSuccess ? (
          <motion.form
            key="form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            onSubmit={handleFormSubmit}
            className="space-y-4"
          >
            {/* Input Header */}
            {isAuthenticated && (
              <div className="flex items-center gap-2 px-1 mb-2">
                <Sparkles size={14} className="text-blue-600" />
                <p className="text-[10px] font-black uppercase tracking-widest text-blue-600">Autofilled from Profile</p>
              </div>
            )}

            <InputField 
              icon={<User size={18} />} 
              name="name" 
              placeholder="Guest Full Name" 
              value={form.name} 
              onChange={handleChange} 
            />

            <InputField 
              icon={<Mail size={18} />} 
              name="email" 
              type="email"
              placeholder="Email Address" 
              value={form.email} 
              onChange={handleChange} 
            />

            <InputField 
              icon={<Phone size={18} />} 
              name="phone" 
              type="tel"
              placeholder="Mobile Number (10 Digits)" 
              value={form.phone} 
              onChange={handleChange} 
            />

            {/* ERROR UI WIRING */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-2 text-rose-500 text-xs font-bold bg-rose-50 p-3 rounded-xl border border-rose-100"
                >
                  <AlertCircle size={14} /> {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* ACTION BUTTON WIRING */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-blue-600 transition-all duration-300 active:scale-95 disabled:opacity-70 disabled:grayscale"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Verifying...</span>
                </div>
              ) : (
                "Save & Continue"
              )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] pt-2">
              <ShieldCheck size={14} className="text-emerald-500" />
              Nilgiris Trust Protocol Active
            </div>
          </motion.form>
        ) : (
          /* SUCCESS STATE UI */
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-12 bg-emerald-50/50 rounded-[2.5rem] border border-emerald-100 flex flex-col items-center justify-center text-center px-6"
          >
            <div className="w-16 h-16 bg-white text-emerald-600 rounded-3xl flex items-center justify-center mb-6 shadow-sm border border-emerald-100">
              <CheckCircle2 size={32} />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-1">Details Secured</h3>
            <p className="text-sm text-slate-500 font-bold">
              Your traveler profile has been attached to this booking.
            </p>
            <button 
              onClick={() => setIsSuccess(false)}
              className="mt-6 text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline"
            >
              Edit Details
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Reusable Inner Component for cleaner "Wiring"
function InputField({ icon, name, placeholder, value, onChange, type = "text" }) {
  return (
    <div className="group relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
        {icon}
      </div>
      <input
        type={type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all font-bold text-slate-800 placeholder:text-slate-300 placeholder:font-bold text-sm"
      />
    </div>
  );
}
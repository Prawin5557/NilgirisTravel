import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CreditCard, 
  Smartphone, 
  Building2, 
  ShieldCheck, 
  Lock, 
  CheckCircle2, 
  Zap,
  Info
} from "lucide-react";

export default function PaymentSection({ onConfirm = () => {}, isProcessing = false }) {
  const [method, setMethod] = useState("upi");

  const paymentMethods = [
    { id: "upi", label: "UPI", desc: "Scan & Pay", icon: <Smartphone size={18} /> },
    { id: "card", label: "Card", desc: "Credit/Debit", icon: <CreditCard size={18} /> },
    { id: "hotel", label: "Hotel", desc: "Pay on Arrival", icon: <Building2 size={18} /> },
  ];

  return (
    <div className="w-full">
      {/* --- PREMIUM TABS --- */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8 relative">
        {paymentMethods.map((m) => (
          <button
            key={m.id}
            onClick={() => setMethod(m.id)}
            className={`relative flex-1 py-3 flex flex-col items-center justify-center transition-all duration-300 z-10 ${
              method === m.id ? "text-white" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <div className="flex items-center gap-2 mb-0.5">
              {m.icon}
              <span className="text-xs font-black uppercase tracking-widest">{m.label}</span>
            </div>
            <span className={`text-[9px] font-bold uppercase opacity-60 ${method === m.id ? "text-blue-100" : "text-slate-400"}`}>
              {m.desc}
            </span>

            {method === m.id && (
              <motion.div
                layoutId="activePaymentTab"
                className="absolute inset-0 bg-slate-900 rounded-xl shadow-lg -z-10"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
          </button>
        ))}
      </div>

      {/* --- DYNAMIC CONTENT --- */}
      <div className="min-h-[180px]">
        <AnimatePresence mode="wait">
          {method === "upi" && (
            <motion.div
              key="upi"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="group relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                  <Zap size={18} />
                </div>
                <input
                  type="text"
                  placeholder="vpa@bankname"
                  className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-slate-800 placeholder:text-slate-400 placeholder:font-medium"
                />
              </div>
            </motion.div>
          )}

          {method === "card" && (
            <motion.div
              key="card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600">
                  <CreditCard size={18} />
                </div>
                <input
                  type="text"
                  placeholder="0000 0000 0000 0000"
                  className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="MM / YY"
                  className="w-full bg-white border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:border-blue-500 transition-all font-bold text-slate-800"
                />
                <div className="relative group">
                   <input
                    type="password"
                    placeholder="CVV"
                    className="w-full bg-white border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:border-blue-500 transition-all font-bold text-slate-800"
                  />
                  <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                </div>
              </div>
            </motion.div>
          )}

          {method === "hotel" && (
            <motion.div
              key="hotel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-blue-50/50 border border-blue-100 p-6 rounded-[1.5rem] flex items-start gap-4"
            >
              <div className="bg-blue-600 text-white p-2 rounded-xl">
                <Info size={20} />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-1">Payment at Property</h4>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  No pre-payment required. Secure your booking today and pay directly at the front desk upon arrival.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* --- FINAL ACTION --- */}
      <div className="mt-8 space-y-4">
        <motion.button 
          onClick={onConfirm}
          disabled={isProcessing}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className={`w-full py-5 rounded-2xl font-black text-lg shadow-xl transition-all flex items-center justify-center gap-3 group relative overflow-hidden ${
            isProcessing 
              ? "bg-slate-300 text-slate-500 cursor-not-allowed" 
              : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-200"
          }`}
        >
          {/* FIXED: Using global CSS class for shimmer */}
          <div className="absolute inset-0 w-1/2 h-full bg-white/20 animate-shimmer transition-none pointer-events-none" />
          
          {isProcessing ? (
            <>
              <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing...
            </>
          ) : (
            <>
              <Lock size={20} className="text-emerald-200" />
              Confirm Booking
            </>
          )}
        </motion.button>

        <div className="flex items-center justify-center gap-6 text-slate-400">
          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest">
            <ShieldCheck size={14} className="text-blue-500" /> Secure SSL
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest">
            <CheckCircle2 size={14} className="text-emerald-500" /> Verified PCI
          </div>
        </div>
      </div>
    </div>
  );
}
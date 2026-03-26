import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CreditCard, 
  Smartphone, 
  Building2, 
  ShieldCheck, 
  Lock, 
  CheckCircle2, 
  Zap,
  Info,
  ChevronRight,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner";
import { formatCurrency } from "../../utils/invoice";

/**
 * Nilgiris Travel - Master Payment Hub
 * Fully wired to handle UPI, Card, and Pay-on-Arrival logic.
 */
export default function PaymentSection({ onConfirm, isProcessing = false, totalAmount = 0 }) {
  const [method, setMethod] = useState("upi");
  
  // Form States
  const [upiId, setUpiId] = useState("");
  const [cardData, setCardData] = useState({ number: "", expiry: "", cvv: "" });

  const paymentMethods = [
    { id: "upi", label: "UPI", desc: "Instant", icon: <Zap size={18} /> },
    { id: "card", label: "Card", desc: "Secure", icon: <CreditCard size={18} /> },
    { id: "hotel", label: "Arrival", desc: "Cash/POS", icon: <Building2 size={18} /> },
  ];

  // 1. INPUT FORMATTING & MASKING WIRING
  const handleCardNumber = (e) => {
    const val = e.target.value.replace(/\D/g, "").substring(0, 16);
    const formatted = val.replace(/(\d{4})(?=\d)/g, "$1 ");
    setCardData({ ...cardData, number: formatted });
  };

  const handleExpiry = (e) => {
    let val = e.target.value.replace(/\D/g, "").substring(0, 4);
    if (val.length >= 3) {
      val = `${val.slice(0, 2)}/${val.slice(2)}`;
    }
    setCardData({ ...cardData, expiry: val });
  };

  const handleCvv = (e) => {
    const val = e.target.value.replace(/\D/g, "").substring(0, 3);
    setCardData({ ...cardData, cvv: val });
  };

  // 2. VALIDATION WIRING
  const validation = useMemo(() => {
    if (method === "upi") {
      return { 
        isValid: upiId.includes("@") && upiId.length > 5, 
        msg: "Enter a valid UPI ID (e.g. name@bank)" 
      };
    }
    if (method === "card") {
      return { 
        isValid: cardData.number.length === 19 && cardData.expiry.length === 5 && cardData.cvv.length === 3, 
        msg: "Complete all card details" 
      };
    }
    return { isValid: true, msg: "" };
  }, [method, upiId, cardData]);

  // 3. FINAL SUBMISSION WIRING
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validation.isValid) {
      toast.error(validation.msg, { icon: <AlertCircle className="text-rose-500" /> });
      return;
    }

    // Wiring: Standardized payload for bookingService.js
    onConfirm({
      paymentMethod: method,
      paymentDetails: method === "upi" ? { upiId } : method === "card" ? { last4: cardData.number.slice(-4) } : { payOnArrival: true },
      timestamp: new Date().toISOString()
    });
  };

  return (
    <div className="w-full">
      {/* --- PAYMENT TABS --- */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8 relative border border-slate-200/50">
        {paymentMethods.map((m) => (
          <button
            key={m.id}
            disabled={isProcessing}
            onClick={() => setMethod(m.id)}
            className={`relative flex-1 py-3 flex flex-col items-center justify-center transition-all duration-300 z-10 ${
              isProcessing ? "opacity-50 cursor-not-allowed" : ""
            } ${method === m.id ? "text-white" : "text-slate-500 hover:text-slate-800"}`}
          >
            <div className="flex items-center gap-2 mb-0.5">
              {m.icon}
              <span className="text-[10px] font-black uppercase tracking-widest">{m.label}</span>
            </div>
            <span className={`text-[8px] font-black uppercase opacity-60 tracking-tighter ${method === m.id ? "text-blue-200" : "text-slate-400"}`}>
              {m.desc}
            </span>

            {method === m.id && (
              <motion.div
                layoutId="activePaymentTab"
                className="absolute inset-0 bg-slate-900 rounded-xl shadow-lg -z-10 border border-slate-700"
                transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
              />
            )}
          </button>
        ))}
      </div>

      {/* --- DYNAMIC FORM FIELDS --- */}
      <div className="min-h-[160px]">
        <AnimatePresence mode="wait">
          {method === "upi" && (
            <motion.div key="upi" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
              <div className="group relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                  <Smartphone size={18} />
                </div>
                <input
                  type="text"
                  disabled={isProcessing}
                  placeholder="Enter UPI ID (e.g., traveler@okaxis)"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all font-bold text-slate-800 disabled:bg-slate-50 disabled:text-slate-400"
                />
              </div>
              <div className="mt-4 flex items-center gap-2 px-2">
                 <div className="flex -space-x-2">
                    {['GooglePay', 'PhonePe', 'Paytm'].map(p => <div key={p} className="w-5 h-5 rounded-full bg-slate-200 border-2 border-white" />)}
                 </div>
                 <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Supports all major UPI apps</p>
              </div>
            </motion.div>
          )}

          {method === "card" && (
            <motion.div key="card" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-3">
              <div className="relative group">
                <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600" size={18} />
                <input
                  type="text"
                  disabled={isProcessing}
                  placeholder="0000 0000 0000 0000"
                  value={cardData.number}
                  onChange={handleCardNumber}
                  className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-blue-500 transition-all font-bold text-slate-800 disabled:bg-slate-50"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  disabled={isProcessing}
                  placeholder="MM / YY"
                  value={cardData.expiry}
                  onChange={handleExpiry}
                  className="w-full bg-white border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:border-blue-500 transition-all font-bold text-slate-800"
                />
                <div className="relative group">
                   <input
                    type="password"
                    disabled={isProcessing}
                    placeholder="CVV"
                    value={cardData.cvv}
                    onChange={handleCvv}
                    className="w-full bg-white border border-slate-200 rounded-2xl py-4 px-6 pr-12 outline-none focus:border-blue-500 transition-all font-bold text-slate-800"
                  />
                  <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                </div>
              </div>
            </motion.div>
          )}

          {method === "hotel" && (
            <motion.div key="hotel" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="bg-blue-50/50 border border-blue-100 p-6 rounded-[2rem] flex items-start gap-4">
              <div className="bg-blue-600 text-white p-2.5 rounded-xl shadow-lg shadow-blue-200">
                <Info size={20} />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-1">Hassle-Free Confirmation</h4>
                <p className="text-[11px] text-slate-500 font-bold leading-relaxed">
                  Reserve your slot immediately. Your digital ticket is issued now, and you can settle the bill at the property via Cash, Card, or UPI.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* --- MASTER ACTION BUTTON --- */}
      <div className="mt-10 space-y-5">
        <motion.button 
          onClick={handleSubmit}
          disabled={isProcessing || (method !== 'hotel' && !validation.isValid)}
          whileTap={{ scale: 0.98 }}
          className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl transition-all flex items-center justify-center gap-3 relative overflow-hidden ${
            isProcessing || (method !== 'hotel' && !validation.isValid)
              ? "bg-slate-200 text-slate-400 cursor-not-allowed" 
              : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200"
          }`}
        >
          {isProcessing ? (
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Verifying Assets...</span>
            </div>
          ) : (
            <>
              Confirm & Pay {formatCurrency(totalAmount)}
              <ChevronRight size={18} />
            </>
          )}
          {/* Subtle Glow Effect on Valid */}
          {!isProcessing && validation.isValid && (
             <div className="absolute inset-0 bg-white/10 animate-pulse pointer-events-none" />
          )}
        </motion.button>

        <div className="flex items-center justify-center gap-8 border-t border-slate-100 pt-6">
          <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-slate-400">
            <ShieldCheck size={14} className="text-blue-600" /> SSL 256-BIT
          </div>
          <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-slate-400">
            <CheckCircle2 size={14} className="text-emerald-500" /> PCI COMPLIANT
          </div>
          <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-slate-400">
            <Lock size={14} /> ENCRYPTED
          </div>
        </div>
      </div>
    </div>
  );
}
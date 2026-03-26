import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  Users,
  Info,
  ShieldCheck,
  ChevronRight,
  Zap,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { formatCurrency } from "../../utils/invoice";

export default function BookingPanel({ price, title, propertyId, roomId }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  // WIRING: Default values for robustness
  const pricePerNight = price || 0;
  const platformFee = 420;
  
  // State Wiring
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);

  // 1. DATE CALCULATION LOGIC
  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [checkIn, checkOut]);

  // 2. FINANCIAL WIRING
  const calculations = useMemo(() => {
    const base = nights * pricePerNight;
    const gst = base * 0.18; // 18% GST standard for hospitality
    const total = base + gst + platformFee;
    return { base, gst, total };
  }, [nights, pricePerNight]);

  // 3. BOOKING HANDLER (FULLY WIRED)
  const handleBooking = () => {
    // Validation
    if (!checkIn || !checkOut) return toast.error("Please select travel dates");
    if (nights <= 0) return toast.error("Check-out must be after check-in");
    
    // Auth Check
    if (!isAuthenticated) {
      toast.info("Identification Required", {
        description: "Please sign in to secure your reservation."
      });
      return navigate("/login", { state: { from: `/details/${propertyId}` } });
    }

    // Wiring state to the Billing page
    navigate("/billing", {
      state: {
        type: "Hotel",
        propertyId,
        roomId,
        title,
        hotelTitle: title,
        checkIn,
        checkOut,
        guests,
        totalAmount: calculations.total,
        basePrice: calculations.base,
        nights,
        pricePerNight,
        travelDateLabel: `${new Date(checkIn).toLocaleDateString('en-IN')} - ${new Date(checkOut).toLocaleDateString('en-IN')}`,
      },
    });
  };

  return (
    <div className="w-full bg-white">
      {/* Price Display */}
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Stay Fare</p>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-black tracking-tight text-slate-900">
              {formatCurrency(pricePerNight)}
            </span>
            <span className="text-sm font-bold text-slate-400">/ night</span>
          </div>
        </div>
        <div className="bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl border border-emerald-100 flex items-center gap-1.5 animate-pulse">
           <Zap size={14} className="fill-emerald-600" />
           <span className="text-[10px] font-black uppercase tracking-widest">Instant Book</span>
        </div>
      </div>

      {/* Date Selectors */}
      <div className="space-y-3 mb-8">
        <div className="grid grid-cols-2 gap-2">
          <DateInput 
            label="Check-In" 
            value={checkIn} 
            onChange={(e) => setCheckIn(e.target.value)} 
            min={new Date().toISOString().split("T")[0]}
          />
          <DateInput 
            label="Check-Out" 
            value={checkOut} 
            onChange={(e) => setCheckOut(e.target.value)} 
            min={checkIn || new Date().toISOString().split("T")[0]}
          />
        </div>

        <div className="group relative">
          <label className="absolute left-4 top-2 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 group-focus-within:text-blue-600">
            Total Guests
          </label>
          <Users className="absolute bottom-3 left-4 text-slate-300" size={18} />
          <input
            type="number"
            min="1"
            max="10"
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full rounded-2xl border border-slate-100 bg-slate-50 px-12 pb-3 pt-7 text-sm font-bold text-slate-800 outline-none focus:border-blue-500 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Price Breakdown Wiring */}
      <div className="mb-8">
        <AnimatePresence mode="wait">
          {nights > 0 ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-4 border-t border-slate-50 pt-6"
            >
              <PriceRow label={`${formatCurrency(pricePerNight)} × ${nights} nights`} value={formatCurrency(calculations.base)} />
              <PriceRow label="GST (18%)" value={formatCurrency(calculations.gst)} isInfo />
              <PriceRow label="Platform Fee" value={formatCurrency(platformFee)} />
              
              <div className="pt-4 border-t border-dashed border-slate-200 flex justify-between items-center">
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400">Grand Total</p>
                  <p className="text-3xl font-black text-blue-600">{formatCurrency(calculations.total)}</p>
                </div>
                <div className="text-right">
                   <p className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-md">Locked Price</p>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-slate-100 bg-slate-50/50 py-6 text-center">
              <div className="flex flex-col items-center gap-2">
                <Calendar size={24} className="text-slate-200" />
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Pick dates to calculate total
                </p>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Primary Action Button */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleBooking}
        className={`w-full py-5 rounded-[1.5rem] font-black text-lg flex items-center justify-center gap-3 transition-all shadow-xl active:scale-95 ${
          nights > 0 
          ? "bg-slate-900 text-white shadow-slate-200 hover:bg-blue-600" 
          : "bg-slate-100 text-slate-400 cursor-not-allowed"
        }`}
      >
        {nights > 0 ? `RESERVE FOR ${nights} NIGHTS` : "CHOOSE DATES"}
        <ChevronRight size={20} />
      </motion.button>

      {/* Trust Badges */}
      <div className="mt-8 space-y-3">
        <TrustBadge icon={<CheckCircle2 size={14} className="text-emerald-500" />} text="Free cancellation before 48 hours" />
        <TrustBadge icon={<ShieldCheck size={14} className="text-blue-500" />} text="Verified property and inventory" />
      </div>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function DateInput({ label, value, onChange, min }) {
  return (
    <div className="group relative flex-1">
      <label className="absolute left-4 top-2 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 group-focus-within:text-blue-600 transition-colors">
        {label}
      </label>
      <Calendar className="absolute bottom-3 left-4 text-slate-300" size={16} />
      <input
        type="date"
        value={value}
        onChange={onChange}
        min={min}
        className="w-full cursor-pointer rounded-2xl border border-slate-100 bg-slate-50 px-11 pb-3 pt-7 text-xs font-black text-slate-800 outline-none transition-all focus:border-blue-500 focus:bg-white"
      />
    </div>
  );
}

const PriceRow = ({ label, value, isInfo }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
      {label} {isInfo && <Info size={12} className="text-slate-300" />}
    </div>
    <span className="text-sm font-black text-slate-900">{value}</span>
  </div>
);

const TrustBadge = ({ icon, text }) => (
  <div className="flex items-center gap-3 px-4">
    {icon}
    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{text}</span>
  </div>
);
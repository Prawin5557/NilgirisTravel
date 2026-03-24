import React, { useState } from "react";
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
} from "lucide-react";

function BookingPanel({ price, title, propertyId, roomId }) {
  const navigate = useNavigate();
  const pricePerNight = price || 4500;
  const serviceFee = 420;
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);

  const getNights = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  const nights = getNights();
  const baseTotal = nights * pricePerNight;
  const grandTotal = baseTotal + serviceFee;

  const handleBooking = () => {
    if (!checkIn || !checkOut || nights <= 0 || !propertyId || !roomId) return;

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
        total: grandTotal,
        totalAmount: grandTotal,
        nights,
        pricePerNight,
        travelDateLabel: `${checkIn} - ${checkOut}`,
      },
    });
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black tracking-tight text-slate-900">
              ₹{pricePerNight.toLocaleString("en-IN")}
            </span>
            <span className="text-sm font-bold text-slate-400">/ night</span>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-600">
            <Zap size={12} fill="currentColor" /> Best Price
          </div>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="group relative">
              <label className="absolute left-4 top-2 text-[10px] font-black uppercase tracking-widest text-slate-400 transition-colors group-focus-within:text-blue-600">
                Check-In
              </label>
              <Calendar className="absolute bottom-3 left-4 text-slate-300" size={16} />
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full cursor-pointer rounded-2xl border border-slate-100 bg-slate-50 px-11 pb-3 pt-7 text-sm font-bold text-slate-800 outline-none transition-all focus:border-blue-500 focus:bg-white"
              />
            </div>
            <div className="group relative">
              <label className="absolute left-4 top-2 text-[10px] font-black uppercase tracking-widest text-slate-400 transition-colors group-focus-within:text-blue-600">
                Check-Out
              </label>
              <Calendar className="absolute bottom-3 left-4 text-slate-300" size={16} />
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full cursor-pointer rounded-2xl border border-slate-100 bg-slate-50 px-11 pb-3 pt-7 text-sm font-bold text-slate-800 outline-none transition-all focus:border-blue-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="group relative">
            <label className="absolute left-4 top-2 text-[10px] font-black uppercase tracking-widest text-slate-400 transition-colors group-focus-within:text-blue-600">
              Guests
            </label>
            <Users className="absolute bottom-3 left-4 text-slate-300" size={16} />
            <input
              type="number"
              min="1"
              max="10"
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full rounded-2xl border border-slate-100 bg-slate-50 px-11 pb-3 pt-7 text-sm font-bold text-slate-800 outline-none transition-all focus:border-blue-500 focus:bg-white"
            />
          </div>
        </div>
      </div>

      <div className="mb-6">
        <AnimatePresence mode="wait">
          {nights > 0 ? (
            <motion.div
              key="breakdown"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-3 border-t border-slate-50 pt-4">
                <PriceRow
                  label={`₹${pricePerNight.toLocaleString("en-IN")} × ${nights} nights`}
                  value={`₹${baseTotal.toLocaleString("en-IN")}`}
                />
                <PriceRow label="Platform Service Fee" value={`₹${serviceFee}`} isInfo />
                <div className="mt-2 flex items-center justify-between border-t border-dashed border-slate-200 pt-4">
                  <span className="text-lg font-black text-slate-900">Total Amount</span>
                  <span className="text-2xl font-black text-blue-600">
                    ₹{grandTotal.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-4 text-center">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                Select dates to see pricing
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>

      <div className="space-y-6">
        <motion.button
          whileHover={nights > 0 ? { scale: 1.02 } : {}}
          whileTap={nights > 0 ? { scale: 0.98 } : {}}
          onClick={handleBooking}
          disabled={nights <= 0 || !propertyId || !roomId}
          className={`flex w-full items-center justify-center gap-3 rounded-2xl py-4 text-lg font-black shadow-xl transition-all duration-300 ${
            nights > 0 && propertyId && roomId
              ? "bg-slate-900 text-white shadow-slate-200 hover:bg-blue-600"
              : "cursor-not-allowed bg-slate-100 text-slate-400 shadow-none"
          }`}
        >
          {nights > 0 ? "Reserve Now" : "Pick Dates"} <ChevronRight size={20} />
        </motion.button>

        <div className="flex flex-col gap-3">
          <TrustBadge icon={<CheckCircle2 size={14} className="text-emerald-500" />} text="No payment required yet" />
          <TrustBadge icon={<ShieldCheck size={14} className="text-blue-500" />} text="Secure 256-bit SSL Checkout" />
        </div>
      </div>
    </div>
  );
}

const PriceRow = ({ label, value, isInfo }) => (
  <div className="flex items-center justify-between text-sm">
    <div className="flex items-center gap-1.5 font-bold text-slate-500">
      {label} {isInfo && <Info size={12} className="cursor-help text-slate-300" />}
    </div>
    <span className="font-black text-slate-900">{value}</span>
  </div>
);

const TrustBadge = ({ icon, text }) => (
  <div className="flex items-center justify-center gap-2">
    {icon}
    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{text}</span>
  </div>
);

export default BookingPanel;

import React from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Calendar,
  Users,
  ShieldCheck,
  Info,
  Zap,
} from "lucide-react";

export default function BookingSummary({ data = {} }) {
  const nights = Number(data.nights || 0);
  const pricePerNight = Number(data.pricePerNight || 0);
  const serviceFee = 420;
  const baseTotal = nights > 0 ? nights * pricePerNight : Number(data.total || 0) - serviceFee;
  const finalTotal = Number(data.total || baseTotal + serviceFee || 0);

  const containerVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { staggerChildren: 0.1, delayChildren: 0.3 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white shadow-[0_20px_60px_rgba(0,0,0,0.05)]"
    >
      <div className="flex items-center justify-between bg-slate-900 px-8 py-4">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70">Price Locked</span>
        </div>
        <Zap size={14} className="fill-yellow-400 text-yellow-400" />
      </div>

      <div className="p-8">
        <motion.h2 variants={itemVariants} className="mb-6 text-2xl font-black tracking-tight text-slate-900">
          Booking Summary
        </motion.h2>

        <motion.div variants={itemVariants} className="mb-8 space-y-5">
          <SummaryItem icon={<MapPin className="text-blue-500" size={18} />} label="Destination" value={data.hotelTitle || data.title || "Property"} />
          <SummaryItem icon={<Calendar className="text-blue-500" size={18} />} label="Duration" value={`${data.checkIn || "TBD"} - ${data.checkOut || "TBD"}`} />
          <SummaryItem icon={<Users className="text-blue-500" size={18} />} label="Guests" value={`${data.guests || 1} Adult(s)`} />
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-3 rounded-3xl bg-slate-50 p-6">
          <div className="flex justify-between text-sm font-bold text-slate-500">
            <span>Base Fare</span>
            <span>₹{Math.max(baseTotal, 0).toLocaleString("en-IN")}</span>
          </div>

          <div className="flex justify-between text-sm font-bold text-slate-500">
            <span className="flex items-center gap-1.5">
              Service Fee <Info size={12} className="text-slate-300" />
            </span>
            <span>₹{serviceFee.toLocaleString("en-IN")}</span>
          </div>

          <div className="mt-2 border-t border-dashed border-slate-200 pt-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="mb-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Grand Total</p>
                <p className="text-3xl font-black leading-none text-slate-900">₹{finalTotal.toLocaleString("en-IN")}</p>
              </div>
              <div className="text-right">
                <span className="rounded-lg bg-emerald-100 px-2 py-1 text-[10px] font-black uppercase text-emerald-600">Best Price</span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="mt-8 flex items-center gap-3 rounded-2xl border border-blue-50 bg-blue-50/30 p-4">
          <ShieldCheck className="shrink-0 text-blue-600" size={20} />
          <p className="text-[11px] font-bold leading-relaxed text-blue-900/70">
            Your booking is protected by <span className="text-blue-600">Nilgiris Safe-Pay</span>. Free cancellation applies.
          </p>
        </motion.div>

        <motion.div variants={itemVariants} className="mt-6">
          <p className="text-center text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Step 3 of 3: Confirmation
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}

const SummaryItem = ({ icon, label, value }) => (
  <div className="group flex items-center gap-4">
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 transition-colors duration-300 group-hover:bg-blue-50 group-hover:text-blue-600">
      {icon}
    </div>
    <div className="flex flex-col">
      <span className="mb-1 text-[10px] font-black uppercase leading-none tracking-widest text-slate-400">
        {label}
      </span>
      <span className="text-sm font-black tracking-tight text-slate-900">
        {value}
      </span>
    </div>
  </div>
);

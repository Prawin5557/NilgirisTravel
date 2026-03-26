import React from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Calendar,
  Users,
  ShieldCheck,
  Info,
  Zap,
  Hotel,
  Car,
  Bus,
  Receipt,
  Tag
} from "lucide-react";
import { formatCurrency } from "../utils/invoice"; // WIRING: Using your global formatter

export default function BookingSummary({ data = {} }) {
  // 1. DATA WIRING: Adapt to different booking types
  const isHotel = data.type === "Hotel";
  const isCab = data.type === "Cab";
  const isBus = data.type === "Bus";

  // 2. FINANCIAL WIRING: Syncing with Booking.jsx tax logic
  const baseAmount = Number(data.basePrice || data.totalAmount / 1.18 || 0);
  const taxAmount = baseAmount * 0.18;
  const finalTotal = Number(data.totalAmount || 0);

  const containerVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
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
      className="sticky top-28 overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-2xl shadow-slate-200/50"
    >
      {/* Premium Header */}
      <div className="flex items-center justify-between bg-slate-900 px-8 py-5">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-white/80">Secure Checkout</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 backdrop-blur-md">
          <ShieldCheck size={12} className="text-blue-400" />
          <span className="text-[9px] font-black uppercase tracking-widest text-blue-100">Verified</span>
        </div>
      </div>

      <div className="p-8">
        <motion.div variants={itemVariants} className="mb-8">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600 mb-2">Review Selection</p>
          <h2 className="text-3xl font-black tracking-tight text-slate-900 leading-tight">
            {data.title || "Trip Summary"}
          </h2>
        </motion.div>

        {/* Dynamic Detail Wiring */}
        <motion.div variants={itemVariants} className="mb-10 space-y-6">
          <SummaryItem 
            icon={isHotel ? <Hotel size={18} /> : isCab ? <Car size={18} /> : <Bus size={18} />} 
            label="Service Type" 
            value={data.type || "Travel"} 
          />
          <SummaryItem 
            icon={<MapPin className="text-blue-600" size={18} />} 
            label="Route / Location" 
            value={data.location || "Nilgiris"} 
          />
          <SummaryItem 
            icon={<Calendar className="text-blue-600" size={18} />} 
            label="Travel Date" 
            value={data.travelDateLabel || "Select Date"} 
          />
          <SummaryItem 
            icon={<Users className="text-blue-600" size={18} />} 
            label="Quantity / Guests" 
            value={`${data.guests || data.travelers || 1} Person(s)`} 
          />
        </motion.div>

        {/* Financial Breakdown Wiring */}
        <motion.div variants={itemVariants} className="space-y-4 rounded-[2rem] bg-slate-50 p-7 border border-slate-100">
          <div className="flex justify-between text-sm font-bold text-slate-500">
            <span>Base Fare</span>
            <span>{formatCurrency(baseAmount)}</span>
          </div>

          <div className="flex justify-between text-sm font-bold text-slate-500">
            <span className="flex items-center gap-1.5">
              Taxes & Fees (18%) <Info size={12} className="text-slate-300" />
            </span>
            <span>{formatCurrency(taxAmount)}</span>
          </div>

          <div className="mt-4 border-t border-dashed border-slate-200 pt-5">
            <div className="flex items-end justify-between">
              <div>
                <p className="mb-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Payable Now</p>
                <p className="text-4xl font-black leading-none text-blue-600 tracking-tighter">
                  {formatCurrency(finalTotal)}
                </p>
              </div>
              <div className="text-right">
                <div className="bg-emerald-100 text-emerald-700 p-2 rounded-xl">
                  <Zap size={16} fill="currentColor" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Protection Note */}
        <motion.div variants={itemVariants} className="mt-8 flex items-start gap-4 p-5 rounded-2xl bg-blue-50/50 border border-blue-100">
          <Receipt className="shrink-0 text-blue-600 mt-1" size={20} />
          <div>
            <p className="text-xs font-black text-blue-900 uppercase tracking-widest mb-1">Instant Billing</p>
            <p className="text-[11px] font-bold leading-relaxed text-blue-800/60">
              Final tax invoice will be generated and sent to your email immediately after payment.
            </p>
          </div>
        </motion.div>

        {/* Footer Wiring */}
        <motion.div variants={itemVariants} className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center gap-6">
           <div className="flex items-center gap-2 grayscale opacity-50">
              <Tag size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest">No Hidden Fees</span>
           </div>
           <div className="w-1 h-1 rounded-full bg-slate-300" />
           <div className="flex items-center gap-2 grayscale opacity-50">
              <ShieldCheck size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest">SSL Secure</span>
           </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

// Sub-component for clean wiring
const SummaryItem = ({ icon, label, value }) => (
  <div className="group flex items-center gap-5">
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 transition-all duration-300 group-hover:bg-blue-600 group-hover:text-white group-hover:rotate-6 group-hover:shadow-lg group-hover:shadow-blue-200">
      {icon}
    </div>
    <div className="flex flex-col overflow-hidden">
      <span className="mb-1 text-[9px] font-black uppercase leading-none tracking-[0.2em] text-slate-400">
        {label}
      </span>
      <span className="text-sm font-black tracking-tight text-slate-900 truncate">
        {value}
      </span>
    </div>
  </div>
);
import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BellRing, Briefcase, Bus, Calendar, Car, 
  ChevronDown, ChevronUp, Download, Hotel, 
  MapPin, Mountain, Package2, Trash2, 
  Receipt, Compass, RefreshCw, ShieldCheck, 
  Clock, CheckCircle2, AlertCircle
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useBooking } from "../context/BookingContext";
import { downloadBookingInvoice, formatCurrency } from "../utils/invoice";

const filters = ["All", "Hotel", "Bus", "Cab", "Package", "Adventure"];

export default function MyBookings() {
  const navigate = useNavigate();
  const { bookings, loading, error, cancelBooking, refreshBookings } = useBooking();
  
  const [activeFilter, setActiveFilter] = useState("All");
  const [expandedId, setExpandedId] = useState(null);

  // 1. FILTERING WIRING
  const filteredBookings = useMemo(() => {
    let list = bookings;
    if (activeFilter !== "All") {
      list = bookings.filter((b) => b.type === activeFilter || b.bookingType === activeFilter);
    }
    return list;
  }, [activeFilter, bookings]);

  // 2. CANCELLATION WIRING
  const handleCancel = async (bookingId) => {
    toast.promise(cancelBooking(bookingId), {
      loading: 'Processing cancellation...',
      success: 'Booking cancelled. Refund initiated if applicable.',
      error: 'Cancellation failed. Please contact support.',
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      
      {/* --- DASHBOARD HEADER --- */}
      <div className="bg-slate-900 pt-32 pb-16 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-end gap-6">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-blue-600 p-1.5 rounded-lg text-white"><ShieldCheck size={16}/></span>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">Personal Travel Vault</p>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">My Bookings</h1>
            <p className="text-slate-400 mt-2">Track your Nilgiris adventures and manage digital tickets.</p>
          </div>
          
          <button 
            onClick={refreshBookings}
            className="flex items-center gap-2 bg-white/5 border border-white/10 px-6 py-3 rounded-2xl text-xs font-black text-white uppercase tracking-widest hover:bg-white/10 transition-all"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Sync Trips
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 -mt-8">
        
        {/* --- FILTER BAR --- */}
        <div className="flex flex-wrap gap-2 mb-10 bg-white p-2 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
          {filters.map((item) => (
            <button
              key={item}
              onClick={() => setActiveFilter(item)}
              className={`rounded-2xl px-6 py-3 text-[11px] font-black uppercase tracking-widest transition-all ${
                activeFilter === item ? "bg-slate-900 text-white shadow-lg" : "bg-transparent text-slate-500 hover:text-blue-600"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* --- CONTENT STATES --- */}
        {loading && bookings.length === 0 ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-32 bg-slate-200 animate-pulse rounded-[2rem]" />)}
          </div>
        ) : error ? (
          <div className="bg-white rounded-[2.5rem] p-12 text-center border border-rose-100">
            <AlertCircle size={48} className="mx-auto text-rose-500 mb-4" />
            <h2 className="text-xl font-black text-slate-900">Sync Error</h2>
            <p className="text-slate-500 mt-2">{error}</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="bg-white rounded-[3rem] py-24 text-center border-2 border-dashed border-slate-200">
            <Compass size={64} className="mx-auto text-slate-200 mb-6" />
            <h2 className="text-2xl font-black text-slate-900">No {activeFilter === 'All' ? '' : activeFilter} bookings found</h2>
            <p className="text-slate-500 mt-2 max-w-sm mx-auto">Ready for your next trip? Explore our curated mountain stays and experiences.</p>
            <button onClick={() => navigate("/hotels")} className="mt-8 bg-blue-600 text-white px-10 py-4 rounded-2xl font-black shadow-lg hover:bg-blue-700 transition-all">
              Browse Inventory
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <AnimatePresence mode="popLayout">
            {filteredBookings.map((booking, index) => (
              <BookingCard 
                key={booking.id} 
                booking={booking} 
                index={index}
                isExpanded={expandedId === booking.id}
                onToggle={() => setExpandedId(expandedId === booking.id ? null : booking.id)}
                onCancel={handleCancel}
              />
            ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

// --- SUB-COMPONENT: BOOKING CARD ---

function BookingCard({ booking, index, isExpanded, onToggle, onCancel }) {
  const isCancelled = booking.status === "Cancelled";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.05 }}
      className={`overflow-hidden rounded-[2.5rem] border bg-white transition-all duration-500 ${
        isExpanded ? "ring-2 ring-blue-600 shadow-2xl" : "border-slate-200 hover:border-blue-300 shadow-sm"
      } ${isCancelled ? "opacity-75 grayscale" : ""}`}
    >
      <div className="p-6 md:p-8 flex flex-col md:flex-row items-center gap-8">
        {/* Service Icon */}
        <div className={`w-20 h-20 rounded-3xl flex items-center justify-center shrink-0 ${
          booking.type === 'Hotel' ? 'bg-blue-50 text-blue-600' : 
          booking.type === 'Cab' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
        }`}>
          {getIcon(booking.type)}
        </div>

        {/* Essential Info */}
        <div className="flex-1 text-center md:text-left">
          <div className="flex flex-wrap justify-center md:justify-start items-center gap-3 mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{booking.type} • {booking.bookingCode}</span>
            <StatusBadge status={booking.status} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 leading-tight">{booking.title}</h2>
          <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-6 text-xs font-bold text-slate-500">
            <span className="flex items-center gap-2"><Calendar size={14} className="text-blue-500" /> {booking.travelDateLabel || booking.travelDate}</span>
            <span className="flex items-center gap-2"><MapPin size={14} className="text-blue-500" /> {booking.location}</span>
          </div>
        </div>

        {/* Pricing & Quick Actions */}
        <div className="md:w-64 md:border-l md:border-slate-100 md:pl-8 flex flex-col items-center md:items-end">
          <p className="text-2xl font-black text-slate-900 mb-4">{formatCurrency(booking.finalAmount || booking.totalAmount)}</p>
          <div className="flex gap-2">
            <button 
              onClick={(e) => { e.stopPropagation(); downloadBookingInvoice(booking); }} 
              className="p-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
              title="Download Invoice"
            >
              <Receipt size={18} />
            </button>
            <button 
              onClick={onToggle} 
              className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
                isExpanded ? "bg-slate-900 text-white" : "bg-blue-600 text-white shadow-lg shadow-blue-200 active:scale-95"
              }`}
            >
              {isExpanded ? "Close" : "View Details"}
            </button>
          </div>
        </div>
      </div>

      {/* --- EXPANDED DETAILS SECTION --- */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="bg-slate-50 border-t border-slate-100 overflow-hidden"
          >
            <div className="p-8 md:p-12">
              <div className="grid lg:grid-cols-3 gap-10">
                
                {/* 1. Passenger/Billing */}
                <div className="space-y-6">
                  <DetailSection title="Booking Contact" icon={<User size={14}/>}>
                     <DetailLine label="Name" value={booking.travelerName || booking.billing?.name} />
                     <DetailLine label="Email" value={booking.travelerEmail || booking.billing?.email} />
                     <DetailLine label="Phone" value={booking.travelerPhone || booking.billing?.phone} />
                  </DetailSection>
                </div>

                {/* 2. Timeline/Status */}
                <div className="space-y-6">
                  <DetailSection title="Trip Timeline" icon={<Clock size={14}/>}>
                    <div className="space-y-4">
                       <TimelineItem label="Booking Confirmed" time={booking.createdAt} active />
                       <TimelineItem label="Document Issued" time={booking.createdAt} active />
                       <TimelineItem label="Trip Execution" time={booking.travelDate} />
                    </div>
                  </DetailSection>
                </div>

                {/* 3. Final Invoice Breakdown */}
                <div className="space-y-6">
                   <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                      <h4 className="text-[10px] font-black uppercase text-slate-400 mb-4 tracking-widest flex items-center gap-2">
                        <Receipt size={14} className="text-blue-600" /> Invoice Summary
                      </h4>
                      <div className="space-y-3">
                         <div className="flex justify-between text-sm font-bold text-slate-600">
                            <span>Base Fare</span>
                            <span>{formatCurrency(booking.totalAmount * 0.82)}</span>
                         </div>
                         <div className="flex justify-between text-sm font-bold text-slate-600">
                            <span>GST (18%)</span>
                            <span>{formatCurrency(booking.totalAmount * 0.18)}</span>
                         </div>
                         <div className="pt-3 border-t border-dashed border-slate-200 flex justify-between items-center">
                            <span className="text-sm font-black text-slate-900">Total Paid</span>
                            <span className="text-xl font-black text-blue-600">{formatCurrency(booking.finalAmount || booking.totalAmount)}</span>
                         </div>
                      </div>
                   </div>

                   {!isCancelled && (
                     <button 
                      onClick={() => { if(window.confirm("Cancel this trip?")) onCancel(booking.id); }}
                      className="w-full py-4 border-2 border-rose-100 rounded-2xl text-rose-500 text-xs font-black uppercase tracking-widest hover:bg-rose-50 transition-all flex items-center justify-center gap-2"
                     >
                       <Trash2 size={16} /> Cancel Reservation
                     </button>
                   )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// --- UI HELPERS ---

function getIcon(type) {
  const t = type?.toLowerCase();
  if (t === "bus") return <Bus size={36} />;
  if (t === "cab") return <Car size={36} />;
  if (t === "package") return <Package2 size={36} />;
  if (t === "adventure") return <Mountain size={36} />;
  return <Hotel size={36} />;
}

function StatusBadge({ status }) {
  const isCxl = status === "Cancelled";
  return (
    <div className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest flex items-center gap-1 border ${
      isCxl ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
    }`}>
      <div className={`w-1 h-1 rounded-full ${isCxl ? 'bg-rose-500' : 'bg-emerald-500 animate-pulse'}`} />
      {status || 'Confirmed'}
    </div>
  );
}

function DetailSection({ title, icon, children }) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
      <h4 className="text-[10px] font-black uppercase text-slate-400 mb-5 tracking-widest flex items-center gap-2">
        <span className="text-blue-600">{icon}</span> {title}
      </h4>
      {children}
    </div>
  );
}

function DetailLine({ label, value }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0">
      <span className="text-xs font-bold text-slate-400">{label}</span>
      <span className="text-xs font-black text-slate-800">{value || "N/A"}</span>
    </div>
  );
}

function TimelineItem({ label, time, active = false }) {
  return (
    <div className="flex gap-4">
       <div className="flex flex-col items-center">
          <div className={`w-2.5 h-2.5 rounded-full ${active ? 'bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.5)]' : 'bg-slate-200'}`} />
          <div className="w-px h-full bg-slate-100" />
       </div>
       <div>
          <p className={`text-xs font-black uppercase tracking-widest ${active ? 'text-slate-900' : 'text-slate-400'}`}>{label}</p>
          <p className="text-[10px] font-bold text-slate-400 mt-1">{time ? new Date(time).toLocaleDateString() : 'Pending'}</p>
       </div>
    </div>
  );
}
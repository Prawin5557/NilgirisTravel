import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Users, ChevronDown, ShieldCheck, ArrowRight } from "lucide-react";
import { formatCurrency } from "../../utils/invoice";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";

export default function BookingPanel({ property, selectedRoom, setSelectedRoom }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [dates, setDates] = useState({
    checkIn: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    checkOut: new Date(Date.now() + 172800000).toISOString().slice(0, 10)
  });
  const [guests, setGuests] = useState(2);

  // WIRING: Calculation logic
  const nights = Math.max(1, (new Date(dates.checkOut) - new Date(dates.checkIn)) / (1000 * 60 * 60 * 24));
  const totalBase = (selectedRoom?.price || 0) * nights;
  const tax = totalBase * 0.12;
  const grandTotal = totalBase + tax;

  const handleBooking = () => {
    if (!isAuthenticated) {
      toast.info("Please login to proceed with your booking.");
      return navigate("/login", { state: { from: `/details/${property.id}` } });
    }

    if (!selectedRoom) {
      return toast.error("Please select a room type.");
    }

    // FINAL WIRING: Navigate to billing with full state
    navigate("/billing", {
      state: {
        type: "Hotel",
        propertyId: property.id,
        roomId: selectedRoom.id,
        title: property.name,
        roomName: selectedRoom.name,
        location: property.location,
        checkIn: dates.checkIn,
        checkOut: dates.checkOut,
        nights: nights,
        guests: guests,
        totalAmount: grandTotal,
        image: property.imageUrl
      }
    });
  };

  return (
    <div className="bg-white border border-slate-100 rounded-[2.5rem] shadow-2xl shadow-blue-900/10 overflow-hidden">
      <div className="p-8">
        <div className="flex justify-between items-end mb-8">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Price per night</p>
            <p className="text-3xl font-black text-slate-900">{formatCurrency(selectedRoom?.price || 0)}</p>
          </div>
          <div className="text-right">
             <p className="text-sm font-bold text-blue-600 italic">Save 10% today</p>
          </div>
        </div>

        {/* Date Selectors */}
        <div className="grid grid-cols-2 gap-2 mb-4">
           <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <label className="block text-[9px] font-black text-slate-400 uppercase mb-1">Check-In</label>
              <input 
                type="date" 
                value={dates.checkIn}
                onChange={(e) => setDates({...dates, checkIn: e.target.value})}
                className="bg-transparent text-sm font-bold text-slate-900 outline-none w-full" 
              />
           </div>
           <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <label className="block text-[9px] font-black text-slate-400 uppercase mb-1">Check-Out</label>
              <input 
                type="date" 
                value={dates.checkOut}
                onChange={(e) => setDates({...dates, checkOut: e.target.value})}
                className="bg-transparent text-sm font-bold text-slate-900 outline-none w-full" 
              />
           </div>
        </div>

        {/* Room & Guest Selectors */}
        <div className="space-y-2 mb-8">
           <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 relative">
              <label className="block text-[9px] font-black text-slate-400 uppercase mb-1">Room Category</label>
              <select 
                value={selectedRoom?.id}
                onChange={(e) => setSelectedRoom(property.rooms.find(r => r.id === e.target.value))}
                className="bg-transparent text-sm font-bold text-slate-900 outline-none w-full appearance-none cursor-pointer"
              >
                {property.rooms?.map(room => (
                  <option key={room.id} value={room.id}>{room.name}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-4 top-1/2 text-slate-400 pointer-events-none" />
           </div>
           
           <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
              <div>
                <label className="block text-[9px] font-black text-slate-400 uppercase mb-1">Total Guests</label>
                <p className="text-sm font-bold text-slate-900">{guests} Adults</p>
              </div>
              <div className="flex gap-2">
                 <button onClick={() => setGuests(Math.max(1, guests-1))} className="w-8 h-8 rounded-full bg-white border border-slate-200 font-bold">-</button>
                 <button onClick={() => setGuests(Math.min(4, guests+1))} className="w-8 h-8 rounded-full bg-white border border-slate-200 font-bold">+</button>
              </div>
           </div>
        </div>

        {/* Price Breakdown */}
        <div className="space-y-3 mb-8 px-2">
           <div className="flex justify-between text-sm font-bold text-slate-500">
              <span>{formatCurrency(selectedRoom?.price)} x {nights} nights</span>
              <span>{formatCurrency(totalBase)}</span>
           </div>
           <div className="flex justify-between text-sm font-bold text-slate-500">
              <span>Service Fee (12%)</span>
              <span>{formatCurrency(tax)}</span>
           </div>
           <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
              <span className="text-lg font-black text-slate-900">Total</span>
              <span className="text-2xl font-black text-blue-600">{formatCurrency(grandTotal)}</span>
           </div>
        </div>

        <button 
          onClick={handleBooking}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-blue-200 transition-all flex items-center justify-center gap-3 active:scale-95"
        >
          RESERVE NOW <ArrowRight size={20} />
        </button>
      </div>

      <div className="bg-slate-50 p-6 flex items-center justify-center gap-6 border-t border-slate-100">
         <div className="flex items-center gap-1.5 text-[9px] font-black text-slate-400 uppercase tracking-widest">
            <ShieldCheck size={14} className="text-emerald-500" /> Secure
         </div>
         <div className="w-px h-4 bg-slate-200" />
         <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
            Instant Confirmation
         </div>
      </div>
    </div>
  );
}
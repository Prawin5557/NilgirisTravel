import React from "react";
import { motion } from "framer-motion";
import { 
  Star, MapPin, ShieldCheck, Wifi, 
  Coffee, ArrowUpRight, Heart, Zap, 
  Clock, Users, Globe 
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext";
import { formatCurrency } from "../../utils/invoice"; // WIRING: Using global formatter

/**
 * Nilgiris Travel - Universal PlaceCard
 * Fully wired for Hotels, Packages, and Adventures.
 */
function PlaceCard({ item }) {
  const navigate = useNavigate();
  const { toggleWishlist, isInWishlist } = useWishlist();
  
  // 1. DATA WIRING: Handle different data shapes from diverse services
  const id = item.id;
  const title = item.title || item.name;
  const image = item.image || item.imageUrl;
  const rating = item.rating || "New";
  const price = Number(item.price || item.priceFrom || 0);
  const type = item.type || item.category || "Premium";
  
  // WIRING: Context Status
  const inWishlist = isInWishlist(id);

  // 2. DYNAMIC UI LOGIC: Adapt labels based on service type
  const isHotel = item.type === "Hotel" || item.rooms;
  const isPackage = item.duration && item.includes;
  const priceLabel = isHotel ? "/ night" : "/ person";

  const oldPrice = item.oldPrice || Math.round(price * 1.25);
  const discountPercent = Math.round(((oldPrice - price) / oldPrice) * 100);

  // 3. NAVIGATION WIRING
  const handleNavigation = () => {
    // If it's a hotel, go to details. If it's a package/adventure, go to specific info
    const path = isHotel ? `/details/${id}` : `/info/${id}`;
    navigate(path);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -10 }}
      onClick={handleNavigation}
      className="group cursor-pointer bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-blue-900/10 transition-all duration-500 overflow-hidden"
    >
      {/* --- IMAGE SECTION --- */}
      <div className="relative h-64 overflow-hidden">
        <motion.img
          whileHover={{ scale: 1.1 }}
          transition={{ duration: 0.8 }}
          src={image}
          alt={title}
          className="h-full w-full object-cover"
        />
        
        {/* Visual Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

        {/* Top Badges */}
        <div className="absolute left-5 top-5 flex flex-col gap-2">
          {item.isFeatured && (
            <div className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 shadow-lg">
              <Zap size={12} className="text-white fill-white" />
              <span className="text-[9px] font-black uppercase tracking-widest text-white">Featured</span>
            </div>
          )}
          <div className="rounded-xl bg-white/95 backdrop-blur-md px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-slate-900 shadow-sm border border-slate-100">
            {type}
          </div>
        </div>

        {/* Rating Badge */}
        <div className="absolute right-5 top-5 flex items-center gap-1.5 rounded-xl bg-slate-900/40 backdrop-blur-md px-3 py-1.5 text-white border border-white/10">
          <Star size={14} className="fill-yellow-400 text-yellow-400" />
          <span className="text-sm font-black">{rating}</span>
        </div>

        {/* WISHLIST WIRING */}
        <motion.button
          onClick={(e) => {
            e.stopPropagation(); // Critical: Prevents navigation when liking
            toggleWishlist(item);
          }}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          className={`absolute bottom-5 right-5 rounded-2xl p-3 shadow-xl backdrop-blur-md transition-all duration-300 ${
            inWishlist 
              ? "bg-rose-500 text-white" 
              : "bg-white/90 text-slate-400 hover:text-rose-500"
          }`}
        >
          <Heart size={20} fill={inWishlist ? "currentColor" : "none"} />
        </motion.button>
      </div>

      {/* --- CONTENT SECTION --- */}
      <div className="p-8">
        <div className="mb-4">
          <h3 className="text-2xl font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">
            {title}
          </h3>
          <div className="mt-2 flex items-center gap-1.5 text-slate-400">
            <MapPin size={16} className="text-blue-500" />
            <span className="text-xs font-bold uppercase tracking-widest truncate">{item.location || "Nilgiris"}</span>
          </div>
        </div>

        {/* Dynamic Amenities / Info Row */}
        <div className="flex gap-4 py-4 border-y border-slate-50 mb-6 overflow-hidden">
          {isPackage ? (
            <>
              <AmenityItem icon={<Clock size={14}/>} label={item.duration} />
              <AmenityItem icon={<Users size={14}/>} label="Guided" />
            </>
          ) : (
            <>
              <AmenityItem icon={<Wifi size={14} />} label="WiFi" />
              <AmenityItem icon={<Coffee size={14} />} label="Breakfast" />
            </>
          )}
          <AmenityItem icon={<Globe size={14}/>} label="Verified" />
        </div>

        {/* PRICING & ACTION WIRING */}
        <div className="flex items-end justify-between">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-slate-300 line-through">{formatCurrency(oldPrice)}</span>
              <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-[9px] font-black uppercase text-emerald-600 border border-emerald-100">
                {discountPercent}% OFF
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-slate-900">{formatCurrency(price)}</span>
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">{priceLabel}</span>
            </div>
          </div>

          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }} 
            className="rounded-2xl bg-slate-900 p-4 text-white shadow-xl shadow-slate-200 group-hover:bg-blue-600 transition-all"
          >
            <ArrowUpRight size={24} />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

function AmenityItem({ icon, label }) {
  return (
    <div className="flex items-center gap-2 text-slate-400 shrink-0">
      <div className="p-1 rounded-md bg-slate-50 group-hover:text-blue-600 transition-colors">
        {icon}
      </div>
      <span className="text-[10px] font-black uppercase tracking-tighter hidden sm:block">
        {label}
      </span>
    </div>
  );
}

export default PlaceCard;
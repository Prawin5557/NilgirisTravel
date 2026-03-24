import React from "react";
import { motion } from "framer-motion";
import { Star, MapPin, ShieldCheck, Wifi, Coffee, ArrowUpRight, Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext";

function PlaceCard({ item }) {
  const navigate = useNavigate();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const inWishlist = isInWishlist(item.id);
  const formattedPrice = new Intl.NumberFormat("en-IN").format(item.price);
  const oldPrice = item.oldPrice || Math.round(item.price * 1.3);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      onClick={() => navigate(`/details/${item.id}`)}
      className="card-premium-interactive group relative overflow-hidden aspect-card"
    >
      <div className="relative h-full w-full overflow-hidden rounded-[2rem] bg-slate-100">
        <img
          src={item.image}
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
          decoding="async"
          width="550"
          height="410"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        <div className="absolute left-4 top-4 flex flex-col gap-2">
          {item.rating >= 4.5 && (
            <div className="flex items-center gap-1.5 rounded-xl bg-white/90 px-3 py-1.5 shadow-xl backdrop-blur-md">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Verified</span>
            </div>
          )}
          <div className="rounded-xl bg-blue-600 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-white shadow-xl">
            {item.type || "Premium"}
          </div>
        </div>

        <div className="absolute right-4 top-4 flex items-center gap-1.5 rounded-xl border border-white/20 bg-slate-900/40 px-3 py-1.5 text-white backdrop-blur-md">
          <Star size={14} className="fill-yellow-400 text-yellow-400" />
          <span className="text-sm font-black">{item.rating}</span>
        </div>

        <motion.button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(item);
          }}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          className="absolute bottom-4 right-4 rounded-2xl bg-white/90 p-3 shadow-xl backdrop-blur-md transition-all hover:bg-rose-500 hover:text-white"
        >
          <Heart size={20} fill={inWishlist ? "currentColor" : "none"} className={inWishlist ? "text-rose-500" : "text-slate-400"} />
        </motion.button>
      </div>

      <div className="px-4 py-6">
        <div className="mb-2 flex items-start justify-between">
          <div>
            <h3 className="text-premium text-lg group-hover:text-blue-600 transition-colors duration-300">{item.title}</h3>
            <div className="mt-1.5 flex items-center gap-1.5 text-muted-premium text-sm">
              <MapPin size={14} className="text-blue-500" />
              <span className="text-xs font-bold uppercase tracking-wider">{item.location}</span>
            </div>
          </div>
        </div>

        <div className="my-5 flex gap-4 border-y border-slate-50 py-4">
          <AmenityIcon icon={<Wifi size={14} />} label="Free WiFi" />
          <AmenityIcon icon={<Coffee size={14} />} label="Breakfast" />
        </div>

        <div className="mt-6 flex items-end justify-between">
          <div className="flex flex-col">
            <div className="mb-0.5 flex items-center gap-2">
              <span className="text-sm font-bold text-slate-300 line-through">₹{oldPrice}</span>
              <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-[10px] font-black uppercase text-emerald-600">30% Off</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-slate-900">₹{formattedPrice}</span>
              <span className="text-xs font-bold uppercase text-slate-400">/ night</span>
            </div>
          </div>

          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="rounded-2xl bg-slate-900 p-4 text-white shadow-xl shadow-slate-200 transition-all duration-300 group-hover:bg-blue-600">
            <ArrowUpRight size={20} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

function AmenityIcon({ icon, label }) {
  return (
    <div className="group/icon flex items-center gap-2 text-slate-400">
      <div className="rounded-lg bg-slate-50 p-2 transition-colors group-hover/icon:bg-blue-50 group-hover/icon:text-blue-600">
        {icon}
      </div>
      <span className="hidden text-[10px] font-black uppercase tracking-widest opacity-0 transition-opacity group-hover:opacity-100 md:block">
        {label}
      </span>
    </div>
  );
}

export default PlaceCard;

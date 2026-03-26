import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Search, ArrowRight, Trash2, Compass, MapPin, Star, ChevronLeft } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import HotelCard from "../components/cards/PlaceCard"; // Standardized premium cards

export default function Wishlist() {
  const navigate = useNavigate();
  const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();

  // WIRING: Animation Variants
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemAnim = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 pt-24 md:pt-32">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* --- BREADCRUMBS & TOP NAV --- */}
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">
          <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
          <span>/</span>
          <span className="text-slate-900">Wishlist</span>
        </div>

        {/* --- HEADER SECTION --- */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-rose-50 text-rose-500 rounded-2xl shadow-sm border border-rose-100">
                <Heart size={20} fill="currentColor" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500">Member Exclusive</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Your Saved Stays</h1>
            <p className="text-slate-500 font-medium mt-2">Manage your favorite Nilgiris properties in one place.</p>
          </motion.div>

          {wishlist.length > 0 && (
            <motion.button 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => { if(window.confirm("Clear all items?")) clearWishlist(); }}
              className="flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all border border-transparent hover:border-rose-100"
            >
              <Trash2 size={14} /> Clear All
            </motion.button>
          )}
        </div>

        {/* --- WISHLIST GRID WIRING --- */}
        {wishlist && wishlist.length > 0 ? (
          <motion.div 
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            <AnimatePresence mode="popLayout">
              {wishlist.map((hotel) => (
                <motion.div 
                  layout // Makes the grid shift smoothly when an item is removed
                  key={hotel.id}
                  variants={itemAnim}
                  initial="hidden"
                  animate="show"
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                  className="relative"
                >
                  {/* Reusing the pre-wired PlaceCard */}
                  <HotelCard item={hotel} />
                  
                  {/* Additional explicit 'Remove' helper for mobile accessibility */}
                  <div className="absolute top-4 right-16">
                     <div className="bg-white/80 backdrop-blur-md px-3 py-1 rounded-lg border border-slate-100 shadow-sm">
                        <p className="text-[8px] font-black uppercase text-slate-400">In Wishlist</p>
                     </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* --- EMPTY STATE WIRING --- */
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-24 flex flex-col items-center justify-center text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-200 shadow-sm"
          >
            <div className="relative mb-8">
               <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200">
                  <Heart size={48} strokeWidth={1.5} />
               </div>
               <div className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-2 rounded-full shadow-lg border-4 border-white">
                  <Compass size={16} className="animate-spin-slow" />
               </div>
            </div>
            
            <h2 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Your wishlist is empty</h2>
            <p className="text-slate-500 mb-10 max-w-sm mx-auto leading-relaxed">
              Don't miss out on the best mountain views. Save hotels and packages while you explore to find them later.
            </p>
            
            <button 
              onClick={() => navigate("/hotels")}
              className="group flex items-center gap-3 bg-slate-900 text-white px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-600 transition-all shadow-xl active:scale-95"
            >
              Start Exploring <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        )}
      </div>

      {/* --- RECENTLY VIEWED / HELP WIRING --- */}
      {wishlist.length > 0 && (
        <div className="max-w-7xl mx-auto px-6 mt-24">
          <div className="bg-slate-900 rounded-[3rem] p-10 md:p-16 text-white relative overflow-hidden shadow-2xl">
             <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -mr-20 -mt-20" />
             <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="text-center md:text-left">
                   <h2 className="text-3xl font-black mb-2">Ready to turn these into a trip?</h2>
                   <p className="text-slate-400 font-medium">Book your entire wishlist including cabs and local guides in one session.</p>
                </div>
                <button 
                  onClick={() => navigate("/cab")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-black text-sm transition-all whitespace-nowrap"
                >
                   Check Cab Availability
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
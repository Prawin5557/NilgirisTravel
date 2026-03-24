import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Search, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import HotelCard from "../components/cards/PlaceCard"; // Reuse your premium hotel cards

export default function Wishlist() {
  const navigate = useNavigate();
  const { wishlist, removeFromWishlist } = useWishlist();

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      <div className="max-w-7xl mx-auto px-6 py-12">
        
        {/* HEADER */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-rose-50 text-rose-500 rounded-xl">
              <Heart size={20} fill="currentColor" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500">Saved Stays</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Your Wishlist</h1>
        </motion.div>

        {wishlist && wishlist.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence>
              {wishlist.map((hotel) => (
                <div key={hotel.id} className="relative">
                  <HotelCard item={hotel} />
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => removeFromWishlist(hotel.id)}
                    className="absolute -top-3 -right-3 bg-rose-500 text-white p-3 rounded-full shadow-lg hover:bg-rose-600 transition-all z-10"
                    title="Remove from wishlist"
                  >
                    <Heart size={18} fill="white" />
                  </motion.button>
                </div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-24 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100"
          >
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mx-auto mb-6">
              <Heart size={40} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Your wishlist is empty</h2>
            <p className="text-slate-500 mb-8 max-w-xs mx-auto">Save your favorite properties to easily find them later and get price alerts.</p>
            <button 
              onClick={() => navigate("/hotels")}
              className="inline-flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black hover:bg-blue-600 transition-all shadow-xl"
            >
              Start Exploring <ArrowRight size={18} />
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
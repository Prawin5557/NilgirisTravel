import React from "react";
import { motion } from "framer-motion";

const SkeletonCard = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative bg-white rounded-[2.5rem] p-3 border border-slate-100 shadow-sm overflow-hidden"
    >
      {/* --- SHIMMER GRADIENT ANIMATION --- */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{
            repeat: Infinity,
            duration: 1.5,
            ease: "linear",
          }}
          className="w-full h-full bg-gradient-to-r from-transparent via-white/60 to-transparent skew-x-[-20deg]"
        />
      </div>

      {/* --- IMAGE SKELETON --- */}
      <div className="h-64 w-full bg-slate-100 rounded-[2rem] mb-6 relative overflow-hidden">
        {/* Rating Badge Skeleton */}
        <div className="absolute top-4 right-4 w-12 h-6 bg-slate-200 rounded-xl" />
        {/* Tag Badge Skeleton */}
        <div className="absolute top-4 left-4 w-20 h-6 bg-slate-200 rounded-xl" />
      </div>

      {/* --- CONTENT SKELETON --- */}
      <div className="px-4 pb-4">
        {/* Title line */}
        <div className="h-6 bg-slate-100 rounded-lg w-3/4 mb-3" />
        
        {/* Location line */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-3 h-3 bg-slate-100 rounded-full" />
          <div className="h-3 bg-slate-100 rounded-lg w-1/3" />
        </div>

        {/* Amenity Icons Row */}
        <div className="flex gap-4 py-4 border-y border-slate-50 mb-6">
          <div className="w-10 h-10 bg-slate-50 rounded-xl" />
          <div className="w-10 h-10 bg-slate-50 rounded-xl" />
        </div>

        {/* Footer: Price & Button */}
        <div className="flex items-end justify-between mt-2">
          <div className="space-y-2">
            <div className="h-3 bg-slate-50 rounded w-16" /> {/* Old price line */}
            <div className="h-8 bg-slate-100 rounded-lg w-28" /> {/* Main price line */}
          </div>
          
          {/* Action Button Skeleton */}
          <div className="w-12 h-12 bg-slate-900/5 rounded-2xl" />
        </div>
      </div>
    </motion.div>
  );
};

export default SkeletonCard;
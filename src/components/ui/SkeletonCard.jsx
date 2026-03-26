import React from "react";
import { motion } from "framer-motion";

/**
 * Nilgiris Travel - Global Skeleton Engine
 * Wired to: Hotels.jsx, Packages.jsx, and MyBookings.jsx
 */
const SkeletonCard = ({ viewType = "grid" }) => {
  const isList = viewType === "list";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`relative bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden p-2 flex ${
        isList ? "flex-col md:flex-row gap-6" : "flex-col"
      }`}
    >
      {/* --- REFINED SHIMMER EFFECT --- */}
      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{
            repeat: Infinity,
            duration: 1.8,
            ease: "easeInOut",
          }}
          className="w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-20deg]"
        />
      </div>

      {/* --- IMAGE SKELETON --- */}
      <div 
        className={`bg-slate-100 rounded-[2rem] relative overflow-hidden shrink-0 ${
          isList ? "w-full md:w-[40%] h-64 md:h-auto min-h-[240px]" : "h-64 w-full mb-6"
        }`}
      >
        <div className="absolute top-6 left-6 w-20 h-6 bg-slate-200/50 rounded-xl" />
        <div className="absolute top-6 right-6 w-12 h-6 bg-slate-200/50 rounded-xl" />
      </div>

      {/* --- CONTENT SKELETON --- */}
      <div className="flex-1 p-6">
        {/* Title & Badge */}
        <div className="flex items-center gap-2 mb-3">
           <div className="w-16 h-3 bg-blue-50 rounded-full" />
           <div className="w-2 h-2 rounded-full bg-slate-100" />
           <div className="w-24 h-3 bg-slate-100 rounded-full" />
        </div>
        <div className="h-8 bg-slate-100 rounded-2xl w-full mb-2" />
        <div className="h-8 bg-slate-100 rounded-2xl w-2/3 mb-6" />
        
        {/* Sub-lines */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-4 h-4 bg-slate-100 rounded-lg" />
          <div className="h-4 bg-slate-100 rounded-lg w-1/3" />
        </div>

        {/* Amenity Pills */}
        <div className="flex gap-4 py-6 border-y border-slate-50 mb-8">
          <div className="w-12 h-12 bg-slate-50 rounded-2xl" />
          <div className="w-12 h-12 bg-slate-50 rounded-2xl" />
          <div className="w-12 h-12 bg-slate-50 rounded-2xl" />
        </div>

        {/* Price & Button Footer */}
        <div className="flex items-end justify-between mt-auto">
          <div className="space-y-3">
            <div className="h-3 bg-slate-50 rounded-full w-16" />
            <div className="h-10 bg-slate-100 rounded-2xl w-32" />
          </div>
          
          <div className="w-14 h-14 bg-slate-900/5 rounded-3xl" />
        </div>
      </div>
    </motion.div>
  );
};

/**
 * Reusable Loader Grid Component
 * Perfectly wired for Catalog pages
 */
export const SkeletonGrid = ({ count = 6, viewType = "grid" }) => {
  return (
    <div className={`grid gap-8 ${viewType === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} viewType={viewType} />
      ))}
    </div>
  );
};

export default SkeletonCard;
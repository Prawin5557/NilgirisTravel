import React from "react";
import { SearchX, RefreshCcw, Compass } from "lucide-react";
import { motion } from "framer-motion";

/**
 * Nilgiris Travel - Global Empty State Component
 * Wired to handle: Search failures, empty lists, and clearing filters.
 */
export default function EmptyState({ 
  title = "No results found", 
  message, 
  onReset, 
  icon: Icon = SearchX, 
  actionLabel = "Reset All Filters" 
}) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex flex-col items-center justify-center py-24 px-6 bg-white rounded-[3.5rem] border-2 border-dashed border-slate-100 text-center shadow-sm"
    >
      {/* Icon Container with Pulsing Effect */}
      <div className="relative mb-8">
        <motion.div 
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="w-24 h-24 bg-blue-50 rounded-[2rem] flex items-center justify-center text-blue-600"
        >
          <Icon size={48} strokeWidth={1.5} />
        </motion.div>
        <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg border border-slate-50 text-slate-300">
          <Compass size={16} className="animate-spin-slow" />
        </div>
      </div>

      {/* Text Content */}
      <h3 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">
        {title}
      </h3>
      <p className="text-slate-500 font-medium max-w-sm mb-10 leading-relaxed text-sm">
        {message || "We couldn't find any matches. Try adjusting your filters, location, or travel dates."}
      </p>

      {/* Action Button Wiring */}
      {onReset && (
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onReset}
          className="group flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-blue-600 transition-all duration-300"
        >
          <RefreshCcw size={16} className="group-hover:rotate-180 transition-transform duration-500" /> 
          {actionLabel}
        </motion.button>
      )}
    </motion.div>
  );
}
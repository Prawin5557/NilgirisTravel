import { SearchX, RefreshCcw } from "lucide-react";
import { motion } from "framer-motion";

export default function EmptyState({ message, onReset }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 px-6 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 text-center"
    >
      <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-6">
        <SearchX size={40} />
      </div>
      <h3 className="text-2xl font-black text-slate-900 mb-2">No results found</h3>
      <p className="text-slate-500 font-medium max-w-xs mb-8">
        {message || "We couldn't find anything matching your filters. Try adjusting your search."}
      </p>
      <button 
        onClick={onReset}
        className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-blue-600 transition-all active:scale-95"
      >
        <RefreshCcw size={16} /> Reset All Filters
      </button>
    </motion.div>
  );
}
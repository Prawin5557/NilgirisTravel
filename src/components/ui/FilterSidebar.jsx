import React from "react";
import { motion } from "framer-motion";
import { 
  RotateCcw, 
  ChevronDown, 
  Star, 
  Filter, 
  Building2, 
  Home, 
  Palmtree, 
  Hotel 
} from "lucide-react";

function FilterSidebar({ filters, setFilters }) {
  
  const clearFilters = () => {
    setFilters({ price: 10000, rating: "", type: "" });
  };

  const containerVariants = {
    hidden: { opacity: 0, x: -30 },
    visible: { 
      opacity: 1, 
      x: 0, 
      transition: { 
        duration: 0.5, 
        staggerChildren: 0.1,
        when: "beforeChildren" 
      } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] sticky top-32 max-h-[calc(100vh-160px)] overflow-y-auto no-scrollbar"
    >
      {/* --- HEADER --- */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
            <Filter size={18} />
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Filters</h2>
        </div>
        <button 
          onClick={clearFilters}
          className="group flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors"
        >
          <RotateCcw size={12} className="group-hover:rotate-[-45deg] transition-transform" />
          Clear All
        </button>
      </div>

      {/* --- PRICE RANGE --- */}
      <motion.div variants={itemVariants} className="mb-10">
        <div className="flex justify-between items-end mb-4">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Max Budget</h3>
          <span className="text-lg font-black text-blue-600">₹{filters.price.toLocaleString()}</span>
        </div>
        <div className="relative h-6 flex items-center">
          <input
            type="range"
            min="1000"
            max="10000"
            step="500"
            value={filters.price}
            onChange={(e) => setFilters({ ...filters, price: parseInt(e.target.value) })}
            className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>
        <div className="flex justify-between mt-2 text-[10px] font-bold text-slate-300 uppercase tracking-widest">
          <span>₹1k</span>
          <span>₹10k</span>
        </div>
      </motion.div>

      {/* --- RATING PILLS --- */}
      <motion.div variants={itemVariants} className="mb-10">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-5">Guest Rating</h3>
        <div className="grid grid-cols-3 gap-2">
          {["4", "3", "2"].map((r) => (
            <button
              key={r}
              onClick={() => setFilters({ ...filters, rating: r })}
              className={`flex items-center justify-center gap-1 py-2.5 rounded-xl border-2 transition-all duration-300 font-bold text-xs ${
                filters.rating === r
                  ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100"
                  : "bg-white border-slate-50 text-slate-500 hover:border-slate-200"
              }`}
            >
              {r}+ <Star size={12} className={filters.rating === r ? "fill-white" : "fill-current"} />
            </button>
          ))}
        </div>
      </motion.div>

      {/* --- PROPERTY TYPE (CUSTOM RADIOS) --- */}
      <motion.div variants={itemVariants}>
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-5">Property Type</h3>
        <div className="space-y-3">
          <PropertyOption 
            label="All Properties" 
            value="" 
            active={filters.type === ""} 
            onClick={(v) => setFilters({ ...filters, type: v })}
            icon={<Hotel size={16} />}
          />
          <PropertyOption 
            label="Luxury Villas" 
            value="villa" 
            active={filters.type === "villa"} 
            onClick={(v) => setFilters({ ...filters, type: v })}
            icon={<Palmtree size={16} />}
          />
          <PropertyOption 
            label="Premium Hotels" 
            value="hotel" 
            active={filters.type === "hotel"} 
            onClick={(v) => setFilters({ ...filters, type: v })}
            icon={<Building2 size={16} />}
          />
          <PropertyOption 
            label="Cozy Homestays" 
            value="homestay" 
            active={filters.type === "homestay"} 
            onClick={(v) => setFilters({ ...filters, type: v })}
            icon={<Home size={16} />}
          />
        </div>
      </motion.div>

      {/* --- TRUST BADGE --- */}
      <motion.div 
        variants={itemVariants}
        className="mt-10 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3"
      >
        <div className="text-emerald-500">
           <Star size={18} fill="currentColor" />
        </div>
        <p className="text-[10px] font-bold text-slate-500 leading-relaxed uppercase tracking-wider">
          Verified <br /> <span className="text-slate-900">Nilgiris Stays</span>
        </p>
      </motion.div>
    </motion.div>
  );
}

/* --- REUSABLE SUB-COMPONENT --- */
function PropertyOption({ label, value, active, onClick, icon }) {
  return (
    <button
      onClick={() => onClick(value)}
      className={`w-full flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all duration-300 group ${
        active 
          ? "border-blue-600 bg-blue-50/50" 
          : "border-slate-50 bg-white hover:border-slate-200"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg transition-colors ${
          active ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-400 group-hover:text-slate-600"
        }`}>
          {icon}
        </div>
        <span className={`text-xs font-black tracking-tight ${active ? "text-slate-900" : "text-slate-500"}`}>
          {label}
        </span>
      </div>
      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
        active ? "border-blue-600 bg-blue-600" : "border-slate-200"
      }`}>
        {active && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
      </div>
    </button>
  );
}

export default FilterSidebar;
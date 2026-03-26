import React from "react";
import { motion } from "framer-motion";
import { 
  RotateCcw, 
  Star, 
  Filter, 
  Building2, 
  Home, 
  Palmtree, 
  Hotel,
  Wifi,
  Coffee,
  Car,
  ChevronDown
} from "lucide-react";

/**
 * Nilgiris Travel - Advanced Filter Sidebar
 * Wired to: Hotels.jsx Catalog
 */
function FilterSidebar({ filters, setFilters }) {
  
  // WIRING: Default state matches the Catalog requirements
  const clearFilters = () => {
    setFilters({ 
      price: 50000, 
      rating: 0, 
      type: "All",
      amenities: [] 
    });
  };

  const handleAmenityToggle = (amenity) => {
    const current = filters.amenities || [];
    const updated = current.includes(amenity)
      ? current.filter(a => a !== amenity)
      : [...current, amenity];
    setFilters({ ...filters, amenities: updated });
  };

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { 
      opacity: 1, 
      x: 0, 
      transition: { staggerChildren: 0.08 } 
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
      className="bg-white rounded-[2.5rem] p-8 border border-slate-200 shadow-sm sticky top-32 max-h-[calc(100vh-140px)] overflow-y-auto no-scrollbar"
    >
      {/* --- HEADER --- */}
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-100">
            <Filter size={18} />
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Refine</h2>
        </div>
        <button 
          onClick={clearFilters}
          className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors group"
        >
          <RotateCcw size={12} className="group-hover:rotate-[-90deg] transition-transform duration-500" />
          Reset
        </button>
      </div>

      {/* --- PRICE RANGE --- */}
      <motion.div variants={itemVariants} className="mb-10">
        <div className="flex justify-between items-end mb-5">
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Max Price</h3>
            <p className="text-sm font-bold text-slate-500 italic">Per night stay</p>
          </div>
          <span className="text-xl font-black text-blue-600">₹{filters.price?.toLocaleString()}</span>
        </div>
        <div className="relative group">
          <input
            type="range"
            min="1000"
            max="50000"
            step="1000"
            value={filters.price || 50000}
            onChange={(e) => setFilters({ ...filters, price: parseInt(e.target.value) })}
            className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600 group-hover:bg-slate-200 transition-colors"
          />
        </div>
        <div className="flex justify-between mt-3 text-[9px] font-black text-slate-300 uppercase tracking-widest px-1">
          <span>₹1k</span>
          <span>₹25k</span>
          <span>₹50k+</span>
        </div>
      </motion.div>

      {/* --- GUEST RATING --- */}
      <motion.div variants={itemVariants} className="mb-10">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-5">Minimum Rating</h3>
        <div className="grid grid-cols-4 gap-2">
          {[5, 4, 3, 2].map((r) => (
            <button
              key={r}
              onClick={() => setFilters({ ...filters, rating: r })}
              className={`flex flex-col items-center justify-center py-3 rounded-2xl border-2 transition-all duration-300 ${
                filters.rating === r
                  ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-100"
                  : "border-slate-50 bg-slate-50 text-slate-500 hover:border-slate-200 hover:bg-white"
              }`}
            >
              <span className="text-xs font-black">{r}</span>
              <Star size={10} className={filters.rating === r ? "fill-white" : "fill-slate-400"} />
            </button>
          ))}
        </div>
      </motion.div>

      {/* --- PROPERTY TYPE --- */}
      <motion.div variants={itemVariants} className="mb-10">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-5">Property Style</h3>
        <div className="space-y-2">
          <TypeButton label="All Stays" val="All" active={filters.type === "All"} onClick={(v) => setFilters({...filters, type: v})} icon={<Hotel size={14}/>} />
          <TypeButton label="Resorts" val="Resort" active={filters.type === "Resort"} onClick={(v) => setFilters({...filters, type: v})} icon={<Palmtree size={14}/>} />
          <TypeButton label="Hotels" val="Hotel" active={filters.type === "Hotel"} onClick={(v) => setFilters({...filters, type: v})} icon={<Building2 size={14}/>} />
          <TypeButton label="Villas" val="Villa" active={filters.type === "Villa"} onClick={(v) => setFilters({...filters, type: v})} icon={<Home size={14}/>} />
        </div>
      </motion.div>

      {/* --- AMENITIES CHECKLIST --- */}
      <motion.div variants={itemVariants}>
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-5">Amenities</h3>
        <div className="grid grid-cols-2 gap-2">
          <AmenityToggle label="WiFi" icon={<Wifi size={14}/>} active={filters.amenities?.includes("WiFi")} onClick={() => handleAmenityToggle("WiFi")} />
          <AmenityToggle label="Food" icon={<Coffee size={14}/>} active={filters.amenities?.includes("Breakfast")} onClick={() => handleAmenityToggle("Breakfast")} />
          <AmenityToggle label="Parking" icon={<Car size={14}/>} active={filters.amenities?.includes("Parking")} onClick={() => handleAmenityToggle("Parking")} />
          <AmenityToggle label="Pool" icon={<RotateCcw size={14}/>} active={filters.amenities?.includes("Pool")} onClick={() => handleAmenityToggle("Pool")} />
        </div>
      </motion.div>
    </motion.div>
  );
}

/* --- REUSABLE SUB-COMPONENTS --- */

function TypeButton({ label, val, active, onClick, icon }) {
  return (
    <button
      onClick={() => onClick(val)}
      className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all group ${
        active ? "border-blue-600 bg-blue-50/50 shadow-sm" : "border-transparent bg-slate-50 hover:bg-slate-100 text-slate-600"
      }`}
    >
      <div className="flex items-center gap-3">
        <span className={`${active ? "text-blue-600" : "text-slate-400"}`}>{icon}</span>
        <span className={`text-[11px] font-black uppercase tracking-widest ${active ? "text-slate-900" : "text-slate-500"}`}>{label}</span>
      </div>
      {active && <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />}
    </button>
  );
}

function AmenityToggle({ label, icon, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 p-3 rounded-xl border transition-all ${
        active 
          ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100" 
          : "bg-white border-slate-100 text-slate-500 hover:border-blue-200 hover:text-blue-600"
      }`}
    >
      {icon}
      <span className="text-[10px] font-bold uppercase tracking-tight">{label}</span>
    </button>
  );
}

export default FilterSidebar;
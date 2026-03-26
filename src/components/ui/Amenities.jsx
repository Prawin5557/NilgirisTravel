import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { 
  Wifi, Car, Coffee, Tv, Wind, ShieldCheck, Thermometer, 
  Waves, Utensils, Zap, Dumbbell, Map, Mountain, 
  Trees, Snowflake, Camera, Sparkles 
} from "lucide-react";

// --- PROFESSIONAL ICON MAPPING ---
// This allows the component to "read" your database strings and assign icons automatically
const iconMap = {
  wifi: <Wifi size={22} />,
  internet: <Wifi size={22} />,
  parking: <Car size={22} />,
  valet: <Car size={22} />,
  breakfast: <Coffee size={22} />,
  food: <Utensils size={22} />,
  dining: <Utensils size={22} />,
  tv: <Tv size={22} />,
  entertainment: <Tv size={22} />,
  ac: <Wind size={22} />,
  "climate control": <Wind size={22} />,
  security: <ShieldCheck size={22} />,
  safe: <ShieldCheck size={22} />,
  heater: <Snowflake size={22} />,
  heating: <Thermometer size={22} />,
  pool: <Waves size={22} />,
  gym: <Dumbbell size={22} />,
  fitness: <Dumbbell size={22} />,
  trekking: <Mountain size={22} />,
  view: <Trees size={22} />,
  photography: <Camera size={22} />,
  premium: <Sparkles size={22} />,
};

const palette = [
  { color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100" },
  { color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-100" },
  { color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-100" },
  { color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-100" },
  { color: "text-rose-600", bg: "bg-rose-50", border: "border-rose-100" },
];

const defaultItems = [
  { name: "WiFi", key: "wifi", desc: "High-speed fiber" },
  { name: "Parking", key: "parking", desc: "Secure valet" },
  { name: "Breakfast", key: "breakfast", desc: "Local cuisine" },
  { name: "AC", key: "ac", desc: "Climate control" },
];

const Amenities = ({ customAmenities = [] }) => {
  // 1. WIRING LOGIC: Smart Data Mapping
  const items = useMemo(() => {
    const listToProcess = customAmenities.length > 0 ? customAmenities : defaultItems;

    return listToProcess.map((item, index) => {
      // Handle both string arrays ["Wifi", "Parking"] and object arrays [{name: "Wifi"}]
      const name = typeof item === 'string' ? item : item.name;
      const key = (typeof item === 'string' ? item : (item.key || item.name)).toLowerCase();
      const desc = item.desc || "Verified Amenity";
      
      const tone = palette[index % palette.length];

      return {
        icon: iconMap[key] || <Zap size={22} />, // Fallback icon if no match
        name,
        desc,
        ...tone
      };
    });
  }, [customAmenities]);

  // 2. ANIMATION VARIANTS
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const itemAnim = {
    hidden: { y: 15, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 260, damping: 20 } },
  };

  return (
    <section className="py-2">
      {/* Header Section */}
      <div className="flex items-end gap-4 mb-10">
        <div className="shrink-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-[2px] bg-blue-600" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600">
              Comfort First
            </span>
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">
            Guest Conveniences
          </h2>
        </div>
      </div>

      {/* Grid Wiring */}
      <motion.div 
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-50px" }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {items.map((item, index) => (
          <motion.div
            key={index}
            variants={itemAnim}
            whileHover={{ y: -5 }}
            className={`group relative bg-white rounded-[2rem] p-6 border ${item.border} shadow-sm hover:shadow-2xl hover:shadow-blue-900/5 transition-all duration-500`}
          >
            {/* Glossy Overlay Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-[2rem]" />

            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 ${item.bg} ${item.color} rounded-2xl flex items-center justify-center transition-transform duration-700 group-hover:rotate-[15deg] group-hover:scale-110`}>
                {item.icon}
              </div>
              
              {/* Micro-detail Wiring */}
              <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                 <ShieldCheck size={16} className={item.color} />
              </div>
            </div>

            <div>
              <h4 className="font-black text-slate-900 text-sm mb-1 tracking-tight group-hover:text-blue-600 transition-colors">
                {item.name}
              </h4>
              <p className="text-slate-400 text-[11px] font-bold leading-tight">
                {item.desc}
              </p>
            </div>

            {/* Bottom Glow */}
            <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-1 ${item.bg} blur-lg opacity-0 group-hover:opacity-100 transition-opacity`} />
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
};

export default Amenities;
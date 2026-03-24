import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { 
  Wifi, Car, Coffee, Tv, 
  Wind, ShieldCheck, Thermometer, Waves 
} from "lucide-react";

const defaultItems = [
    { 
      icon: <Wifi size={22} />, 
      name: "High-Speed WiFi", 
      desc: "Fiber Optic 500Mbps", 
      color: "text-blue-600", 
      bg: "bg-blue-50" 
    },
    { 
      icon: <Car size={22} />, 
      name: "Valet Parking", 
      desc: "Secure Indoor Garage", 
      color: "text-emerald-600", 
      bg: "bg-emerald-50" 
    },
    { 
      icon: <Coffee size={22} />, 
      name: "Gourmet Breakfast", 
      desc: "Local & Continental", 
      color: "text-orange-600", 
      bg: "bg-orange-50" 
    },
    { 
      icon: <Tv size={22} />, 
      name: "Smart Entertainment", 
      desc: "Netflix & 4K Display", 
      color: "text-purple-600", 
      bg: "bg-purple-50" 
    },
    { 
      icon: <Wind size={22} />, 
      name: "Climate Control", 
      desc: "Centralized AC/Heating", 
      color: "text-rose-600", 
      bg: "bg-rose-50" 
    },
    { 
      icon: <ShieldCheck size={22} />, 
      name: "24/7 Security", 
      desc: "Verified Monitoring", 
      color: "text-slate-600", 
      bg: "bg-slate-50" 
    },
    { 
      icon: <Thermometer size={22} />, 
      name: "Heated Floors", 
      desc: "Smart Home System", 
      color: "text-amber-600", 
      bg: "bg-amber-50" 
    },
    { 
      icon: <Waves size={22} />, 
      name: "Infinity Pool", 
      desc: "Temperature Controlled", 
      color: "text-cyan-600", 
      bg: "bg-cyan-50" 
    },
];

const iconMap = {
  wifi: <Wifi size={22} />,
  parking: <Car size={22} />,
  breakfast: <Coffee size={22} />,
  tv: <Tv size={22} />,
  ac: <Wind size={22} />,
  security: <ShieldCheck size={22} />,
  heater: <Thermometer size={22} />,
  pool: <Waves size={22} />,
};

const palette = [
  { color: "text-blue-600", bg: "bg-blue-50" },
  { color: "text-emerald-600", bg: "bg-emerald-50" },
  { color: "text-orange-600", bg: "bg-orange-50" },
  { color: "text-purple-600", bg: "bg-purple-50" },
];

const Amenities = ({ customAmenities = [] }) => {
  const items = useMemo(() => {
    if (!customAmenities.length) {
      return defaultItems;
    }

    return customAmenities.map((amenity, index) => {
      const key = String(amenity).toLowerCase();
      const tone = palette[index % palette.length];

      return {
        icon: iconMap[key] || <ShieldCheck size={22} />,
        name: amenity,
        desc: "Included with this stay",
        color: tone.color,
        bg: tone.bg,
      };
    });
  }, [customAmenities]);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemAnim = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 24 } },
  };

  return (
    <div className="py-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600 mb-2">
            Features & Services
          </h3>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">
            Premium Amenities
          </h2>
        </div>
        <div className="hidden md:block h-px flex-1 bg-slate-100 mx-10" />
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {items.map((item, index) => (
          <motion.div
            key={index}
            variants={itemAnim}
            whileHover={{ y: -5, scale: 1.02 }}
            className="group relative bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-blue-900/5 transition-all duration-300 cursor-default"
          >
            {/* Soft Glow Background on Hover */}
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[2rem] bg-gradient-to-br ${item.bg} blur-xl -z-10`} />

            <div className="flex flex-col gap-4">
              {/* Icon Container */}
              <div className={`w-12 h-12 ${item.bg} ${item.color} rounded-2xl flex items-center justify-center transition-transform duration-500 group-hover:rotate-[10deg]`}>
                {item.icon}
              </div>

              <div>
                <h4 className="font-black text-slate-900 text-sm mb-1 tracking-tight">
                  {item.name}
                </h4>
                <p className="text-slate-400 text-xs font-medium leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>

            {/* Micro-detail Checkmark */}
            <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className={`p-1 rounded-full ${item.bg}`}>
                <ShieldCheck size={14} className={item.color} />
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default Amenities;

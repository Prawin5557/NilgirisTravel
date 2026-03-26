import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowRight, Clock, Mountain, Star, 
  Users, Calendar, Filter, Compass 
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getAdventuresCatalog } from "../services/travelCatalogService";
import { formatCurrency } from "../utils/invoice";

const categories = ["All", "Trekking", "Camping", "Water", "Cycling", "Sightseeing", "Photography"];

export default function Adventures() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [activeTab, setActiveTab] = useState("All");
  const [adventures, setAdventures] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Booking State
  const [travelDate, setTravelDate] = useState(
    new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10)
  );
  const [travelerCount, setTravelerCount] = useState(1);

  // 1. DATA WIRING: Fetch from service
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAdventuresCatalog();
        setAdventures(data || []);
      } catch (error) {
        toast.error("Failed to load adventure catalog.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // 2. FILTERING LOGIC
  const filteredAdventures = useMemo(() => {
    return adventures.filter(
      (item) => activeTab === "All" || item.category === activeTab
    );
  }, [activeTab, adventures]);

  // 3. BOOKING WIRING
  const handleBook = (item) => {
    if (!isAuthenticated) {
      toast.info("Authentication Required", {
        description: "Please sign in to proceed with booking.",
        action: {
          label: "Login",
          onClick: () => navigate("/login", { state: { from: { pathname: "/adventures" } } })
        }
      });
      return;
    }

    // Pass detailed state to billing page
    navigate("/billing", {
      state: {
        bookingType: "Adventure",
        itemId: item.id,
        title: item.title,
        location: item.location || "Nilgiris Mountains",
        guests: travelerCount,
        date: travelDate,
        unitPrice: item.price,
        totalAmount: item.price * travelerCount,
        image: item.image
      },
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 font-bold animate-pulse">Mapping out adventures...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* --- HERO SECTION --- */}
      <div className="bg-slate-900 pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center lg:text-left">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight"
          >
            Adventure Awaits in the <br /> <span className="text-blue-500">Blue Mountains.</span>
          </motion.h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto lg:mx-0">
            From high-altitude treks to serene camping spots, discover the best outdoor 
            experiences Ooty has to offer.
          </p>
        </div>
      </div>

      {/* --- FILTER & BOOKING BAR --- */}
      <div className="max-w-7xl mx-auto px-6 -mt-10">
        <div className="rounded-[2.5rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <div className="flex flex-col lg:flex-row gap-6 items-center">
            
            {/* Category Filter */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-2 flex-1">
              {categories.map((cat) => (
                <button 
                  key={cat} 
                  onClick={() => setActiveTab(cat)} 
                  className={`rounded-xl px-5 py-3 text-xs font-black tracking-widest uppercase transition-all duration-300 ${
                    activeTab === cat 
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
                      : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Global Settings */}
            <div className="flex flex-wrap gap-4 w-full lg:w-auto border-t lg:border-t-0 lg:border-l border-slate-100 pt-6 lg:pt-0 lg:pl-6">
              <div className="flex-1 lg:w-48 relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" size={18} />
                <input 
                  type="date" 
                  value={travelDate} 
                  onChange={(e) => setTravelDate(e.target.value)} 
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 font-bold text-slate-900 outline-none focus:border-blue-500 transition-colors" 
                />
              </div>
              <div className="flex-1 lg:w-32 relative">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" size={18} />
                <input 
                  type="number" 
                  min="1" 
                  max="10" 
                  value={travelerCount} 
                  onChange={(e) => setTravelerCount(Number(e.target.value))} 
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 font-bold text-slate-900 outline-none focus:border-blue-500 transition-colors" 
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- ADVENTURE GRID --- */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <AnimatePresence mode="popLayout">
          {filteredAdventures.length > 0 ? (
            <motion.div 
              layout
              className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
            >
              {filteredAdventures.map((item) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  key={item.id} 
                  className="group overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white shadow-sm hover:shadow-2xl hover:shadow-slate-200 transition-all duration-500"
                >
                  <div className="relative h-64 overflow-hidden">
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110" 
                    />
                    <div className="absolute left-5 top-5 rounded-xl bg-white/95 backdrop-blur-md px-4 py-2 text-[10px] font-black uppercase tracking-widest text-blue-600 shadow-sm">
                      {item.category}
                    </div>
                    <div className="absolute right-5 top-5 rounded-xl bg-slate-900/40 backdrop-blur-md px-3 py-2 text-xs font-black text-white flex items-center gap-1.5">
                      <Star size={14} className="fill-yellow-400 text-yellow-400" /> {item.rating}
                    </div>
                  </div>

                  <div className="p-8">
                    <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">
                      <span className="flex items-center gap-1.5"><Clock size={14} className="text-blue-600" /> {item.duration}</span>
                      <span className="flex items-center gap-1.5"><Mountain size={14} className="text-blue-600" /> {item.difficulty}</span>
                    </div>
                    
                    <h2 className="text-2xl font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">
                      {item.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-500 line-clamp-2">
                      {item.desc}
                    </p>

                    <div className="mt-8 flex items-center justify-between border-t border-slate-50 pt-6">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Total for {travelerCount} Guest{travelerCount > 1 ? 's' : ''}</p>
                        <p className="text-2xl font-black text-slate-900">{formatCurrency(item.price * travelerCount)}</p>
                      </div>
                      <button 
                        onClick={() => handleBook(item)} 
                        className="rounded-2xl bg-slate-900 px-6 py-4 font-black text-white text-sm transition-all hover:bg-blue-600 active:scale-95 shadow-lg shadow-slate-200"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 bg-white rounded-[3rem] border-2 border-dashed border-slate-200"
            >
              <Compass size={64} className="mx-auto text-slate-200 mb-6" />
              <h3 className="text-2xl font-black text-slate-900">No matching adventures</h3>
              <p className="text-slate-500 mt-2">Try selecting a different category or clearing filters.</p>
              <button 
                onClick={() => setActiveTab("All")}
                className="mt-6 text-blue-600 font-bold hover:underline"
              >
                Show all adventures
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* --- CALL TO ACTION --- */}
      <div className="max-w-7xl mx-auto px-6">
        <motion.div 
          whileInView={{ opacity: 1, scale: 1 }}
          initial={{ opacity: 0, scale: 0.95 }}
          className="rounded-[3rem] bg-gradient-to-br from-blue-600 to-indigo-900 p-10 md:p-16 text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl" />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4">Want a custom Nilgiris itinerary?</h2>
            <p className="text-blue-100 text-lg max-w-2xl mb-10 leading-relaxed">
              Combine adventures with premium hotel stays, luxury cab transfers, and local 
              sightseeing in one single package.
            </p>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => navigate("/packages")} 
                className="flex items-center gap-3 rounded-2xl bg-white px-8 py-4 font-black text-blue-900 transition-all hover:bg-blue-50 active:scale-95 shadow-xl shadow-blue-900/20"
              >
                View Packages <ArrowRight size={18} />
              </button>
              <button 
                onClick={() => navigate("/cab")} 
                className="flex items-center gap-3 rounded-2xl bg-blue-500/20 border border-blue-400/30 px-8 py-4 font-black text-white backdrop-blur-sm transition-all hover:bg-blue-500/30 active:scale-95"
              >
                Book Transfers
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
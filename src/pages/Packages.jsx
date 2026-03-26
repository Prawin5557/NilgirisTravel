import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Camera,
  Car,
  ChevronRight,
  Clock,
  Hotel,
  MapPin,
  ShieldCheck,
  Star,
  Utensils,
  Users,
  Compass,
  Zap,
  CheckCircle2
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getPackagesCatalog } from "../services/travelCatalogService";
import { formatCurrency } from "../utils/invoice";

const categories = ["All", "Family", "Honeymoon", "Adventure", "Solo"];

export default function Packages() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  // --- STATE WIRING ---
  const [activeTab, setActiveTab] = useState("All");
  const [travelerCount, setTravelerCount] = useState(2);
  const [travelDate, setTravelDate] = useState(
    new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10)
  );
  
  const [packages, setPackages] = useState([]);
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 1. DATA FETCHING WIRING
  useEffect(() => {
    const loadPackages = async () => {
      try {
        setLoading(true);
        const response = await getPackagesCatalog();
        setPackages(response || []);
        if (response?.length > 0) {
          setSelectedPackageId(response[0].id);
        }
      } catch (err) {
        setError("Unable to load package catalog. Check your internet connection.");
        toast.error("Catalog Offline");
      } finally {
        setLoading(false);
      }
    };
    loadPackages();
  }, []);

  // 2. FILTERING & SELECTION LOGIC
  const filteredPackages = useMemo(
    () => packages.filter((item) => activeTab === "All" || item.category === activeTab),
    [activeTab, packages]
  );

  const selectedPackage = useMemo(() => 
    filteredPackages.find((p) => p.id === selectedPackageId) || filteredPackages[0]
  , [filteredPackages, selectedPackageId]);

  // 3. NAVIGATION WIRING: Send to Billing
  const handleBook = (pkg) => {
    if (!isAuthenticated) {
      toast.info("Authentication Required", {
        description: "Please sign in to finalize your holiday booking.",
        action: {
          label: "Sign In",
          onClick: () => navigate("/login", { state: { from: { pathname: "/packages" } } })
        }
      });
      return;
    }

    navigate("/billing", {
      state: {
        type: "Package",
        packageId: pkg.id,
        title: pkg.title,
        location: "Nilgiris Mountains",
        travelers: travelerCount,
        travelDate,
        travelDateLabel: new Date(travelDate).toLocaleDateString("en-IN", { dateStyle: 'long' }),
        totalAmount: pkg.price * travelerCount,
        image: pkg.image
      },
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 font-bold animate-pulse">Curating Nilgiris Packages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      
      {/* --- HERO / FILTER BAR --- */}
      <div className="bg-slate-900 pt-32 pb-24 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -mr-20 -mt-20" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-black text-white mb-10 tracking-tight text-center lg:text-left"
          >
            All-Inclusive <span className="text-blue-500">Holidays.</span>
          </motion.h1>

          <div className="rounded-[2.5rem] bg-white p-6 shadow-2xl flex flex-col lg:flex-row gap-6 items-end">
            <div className="flex-1 w-full">
              <p className="mb-3 text-[10px] font-black uppercase tracking-widest text-slate-400">Travel Style</p>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveTab(cat)}
                    className={`rounded-xl px-6 py-3 text-xs font-black uppercase tracking-widest transition-all duration-300 ${
                      activeTab === cat
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                        : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full lg:w-auto">
               <FilterField label="Departure Date" icon={<Calendar size={18} className="text-blue-600" />}>
                  <input
                    type="date"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full bg-transparent font-bold text-slate-900 outline-none"
                  />
               </FilterField>
               <FilterField label="Total Guests" icon={<Users size={18} className="text-blue-600" />}>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={travelerCount}
                    onChange={(e) => setTravelerCount(Number(e.target.value))}
                    className="w-full bg-transparent font-bold text-slate-900 outline-none"
                  />
               </FilterField>
            </div>
          </div>
        </div>
      </div>

      {/* --- CATALOG CONTENT --- */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          
          {/* Left: Scrollable List */}
          <div className="lg:col-span-8 space-y-6">
            <AnimatePresence mode="popLayout">
              {filteredPackages.length > 0 ? (
                filteredPackages.map((pkg, index) => (
                  <motion.div
                    key={pkg.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={() => setSelectedPackageId(pkg.id)}
                    className={`group cursor-pointer flex flex-col md:flex-row overflow-hidden rounded-[2.5rem] border-2 transition-all duration-500 ${
                      selectedPackageId === pkg.id 
                        ? "border-blue-600 bg-blue-50/40 shadow-xl" 
                        : "border-white bg-white shadow-sm hover:border-slate-200"
                    }`}
                  >
                    <div className="md:w-80 h-64 md:h-auto overflow-hidden relative">
                      <img src={pkg.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={pkg.title} />
                      <div className="absolute top-5 left-5 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl text-[10px] font-black uppercase text-blue-600 border border-white">
                         {pkg.tag || pkg.category}
                      </div>
                    </div>

                    <div className="flex-1 p-8">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          <Clock size={14} className="text-blue-600" /> {pkg.duration}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 bg-slate-100 px-2 py-1 rounded-lg">
                          <Star size={12} className="fill-yellow-400 text-yellow-400" /> {pkg.rating}
                        </div>
                      </div>
                      
                      <h3 className="text-2xl font-black text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">{pkg.title}</h3>
                      <p className="text-sm text-slate-500 line-clamp-2 mb-6 leading-relaxed">{pkg.description}</p>
                      
                      <div className="flex flex-wrap gap-2 mb-8">
                        {pkg.includes.map((item) => (
                          <div key={item} className="flex items-center gap-2 bg-white border border-slate-100 px-3 py-1.5 rounded-xl text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                            <CheckCircle2 size={12} className="text-emerald-500" /> {item}
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-6">
                        <div>
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total for {travelerCount} Guests</p>
                           <p className="text-2xl font-black text-slate-900">{formatCurrency(pkg.price * travelerCount)}</p>
                        </div>
                        <div className={`p-3 rounded-2xl transition-all ${selectedPackageId === pkg.id ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-100 text-slate-400'}`}>
                          <ChevronRight size={24} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-200">
                  <Compass size={64} className="mx-auto text-slate-200 mb-4" />
                  <h3 className="text-xl font-black text-slate-900">No styles match your search</h3>
                  <button onClick={() => setActiveTab("All")} className="mt-4 text-blue-600 font-bold hover:underline">View All Holiday Styles</button>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Sticky Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="sticky top-32 bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl border border-white/5">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400 mb-8 flex items-center gap-2">
                <Zap size={16} className="fill-blue-400" /> Your Trip Selection
              </h4>

              {selectedPackage ? (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-3xl font-black tracking-tight mb-2 leading-tight">{selectedPackage.title}</h2>
                    <p className="text-slate-400 text-sm font-medium">{selectedPackage.duration} Custom Plan</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <SummaryItem label="Departure" value={new Date(travelDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })} />
                    <SummaryItem label="Group Size" value={`${travelerCount} Person(s)`} />
                  </div>

                  <div className="bg-white/5 rounded-3xl p-6 border border-white/10">
                    <div className="flex justify-between items-end mb-1">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Final Package Price</p>
                      <div className="bg-emerald-500/10 text-emerald-400 text-[10px] font-black px-2 py-1 rounded-lg border border-emerald-500/20">LIVE PRICE</div>
                    </div>
                    <p className="text-5xl font-black text-white mb-2">{formatCurrency(selectedPackage.price * travelerCount)}</p>
                    <p className="text-[10px] text-slate-500 font-medium italic">Includes all taxes, stay, and transport.</p>
                  </div>

                  <div className="space-y-4 pt-4">
                    <button 
                      onClick={() => handleBook(selectedPackage)}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-5 rounded-2xl shadow-xl shadow-blue-900/40 flex items-center justify-center gap-3 transition-all active:scale-95 group"
                    >
                      SECURE THIS HOLIDAY <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button 
                      onClick={() => navigate("/hotels")}
                      className="w-full bg-transparent border border-white/10 hover:bg-white/5 text-white font-black py-4 rounded-2xl text-sm transition-all"
                    >
                      Modify with Stays
                    </button>
                  </div>

                  <div className="pt-8 border-t border-white/10">
                    <div className="flex items-center gap-3 text-slate-400">
                      <ShieldCheck size={18} className="text-blue-500" />
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-white">Instant Confirmation</p>
                        <p className="text-[9px] font-bold text-slate-500">Secure 256-bit encrypted checkout session</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-20 text-slate-500">
                   <Compass size={40} className="mx-auto mb-4 opacity-20" />
                   <p className="text-sm font-bold italic">Select a package from the catalog to see pricing details.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// --- MASTER SUB-COMPONENTS ---

function FilterField({ label, icon, children }) {
  return (
    <div className="flex-1 min-w-[150px] bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-600/5 transition-all">
      <div className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 mb-2">
        {icon} {label}
      </div>
      {children}
    </div>
  );
}

function SummaryItem({ label, value }) {
  return (
    <div>
      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-sm font-black text-white">{value}</p>
    </div>
  );
}
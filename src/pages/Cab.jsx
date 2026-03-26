import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpDown,
  Briefcase,
  Calendar,
  Car,
  CheckCircle2,
  ChevronRight,
  Clock3,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  Users,
  Zap,
  Compass,
  ArrowRight,
  Info
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { getCabOptions } from "../services/travelCatalogService";
import { formatCurrency } from "../utils/invoice";
import { validators, validateRouteSearch } from "../utils/validators";

// --- CONSTANTS ---
const TRIP_TYPES = [
  { id: "outstation", label: "Outstation", hint: "Intercity" },
  { id: "local", label: "Local", hint: "In-city" },
  { id: "airport", label: "Airport", hint: "Transfer" },
];

const POPULAR_ROUTES = [
  { from: "Ooty", to: "Coonoor" },
  { from: "Ooty", to: "Coimbatore Airport" },
  { from: "Mettupalayam", to: "Ooty" },
];

export default function Cab() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  // --- SEARCH STATE ---
  const [tripType, setTripType] = useState("outstation");
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [travelDate, setTravelDate] = useState(new Date(Date.now() + 7200000).toISOString().slice(0, 16));
  const [passengers, setPassengers] = useState(2);
  const [bags, setBags] = useState(2);

  // --- DATA STATE ---
  const [rides, setRides] = useState([]);
  const [selectedRideId, setSelectedRideId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useState(null);
  const [surgeMultiplier, setSurgeMultiplier] = useState(1.0);

  // 1. DATA WIRING: Load Cabs on mount
  useEffect(() => {
    let isMounted = true;
    const fetchCabs = async () => {
      try {
        const data = await getCabOptions();
        if (isMounted) {
          setRides(data || []);
          setLoading(false);
        }
      } catch (err) {
        toast.error("Network error: Could not load cab fleet.");
      }
    };
    fetchCabs();
    return () => { isMounted = false; };
  }, []);

  // 2. LIVE SURGE WIRING: Simulates real-world demand fluctuations
  useEffect(() => {
    const interval = setInterval(() => {
      setSurgeMultiplier(prev => {
        const next = parseFloat((prev + (Math.random() * 0.04 - 0.02)).toFixed(2));
        return Math.min(Math.max(next, 1.0), 1.35); // Caps surge at 35%
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // 3. NAVIGATION STATE WIRING: Handle data from Home page/External links
  useEffect(() => {
    if (location.state?.from) {
      setPickup(location.state.from);
      setDrop(location.state.to || "");
      handleSearch(); // Trigger initial search
    }
  }, [location.state]);

  // 4. SEARCH HANDLER: Wired to Validation Utility
  const handleSearch = () => {
    const validationError = validateRouteSearch(pickup, drop);
    if (validationError) return toast.error(validationError);

    setSearchParams({ pickup, drop, travelDate, passengers, bags, tripType });
    toast.success("Scanning for nearby drivers...", {
      description: `Nilgiris Route: ${pickup} to ${drop}`
    });
  };

  const swapLocations = () => {
    const temp = pickup;
    setPickup(drop);
    setDrop(temp);
  };

  // 5. CALCULATION ENGINE: Computes dynamic pricing based on distance/surge
  const availableRides = useMemo(() => {
    if (!searchParams) return [];
    
    // Mock distance calculation based on input length for variation
    const distance = Math.abs(pickup.length + drop.length) + 12; 
    
    return rides.map(ride => {
      const baseTotal = ride.baseFare + (distance * 16); // ₹16/km
      const dynamicPrice = Math.round(baseTotal * surgeMultiplier);
      return { 
        ...ride, 
        dynamicPrice, 
        distance,
        isSurgeActive: surgeMultiplier > 1.10 
      };
    }).filter(ride => ride.seats >= passengers);
  }, [rides, searchParams, surgeMultiplier, passengers, pickup, drop]);

  const selectedRide = useMemo(() => 
    availableRides.find(r => r.id === selectedRideId) || availableRides[0]
  , [availableRides, selectedRideId]);

  // 6. BILLING WIRING: Redirects with full context
  const handleContinue = () => {
    if (!isAuthenticated) {
      toast.info("Authentication Required", { description: "Please sign in to confirm your ride." });
      return navigate("/login", { state: { from: "/cab" } });
    }
    
    if (!selectedRide) return toast.error("Please select a cab type to proceed.");

    navigate("/billing", {
      state: {
        type: "Cab",
        rideId: selectedRide.id,
        title: `${selectedRide.name} Transfer`,
        location: `${searchParams.pickup} to ${searchParams.drop}`,
        from: searchParams.pickup,
        to: searchParams.drop,
        travelDate: searchParams.travelDate,
        travelDateLabel: new Date(searchParams.travelDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
        totalAmount: selectedRide.dynamicPrice,
        passengers: searchParams.passengers,
        distance: selectedRide.distance,
        image: selectedRide.image
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 pt-24 md:pt-32">
      
      {/* --- HERO / SEARCH HEADER --- */}
      <div className="max-w-7xl mx-auto px-6 mb-12">
        <div className="bg-slate-900 rounded-[3rem] p-8 md:p-12 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -mr-32 -mt-32" />
          
          <div className="relative z-10">
            <div className="mb-10 text-center lg:text-left">
              <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4">
                Premium Mountain <span className="text-blue-500">Fleet.</span>
              </h1>
              <p className="text-slate-400 font-medium">Professional drivers for Ooty, Coonoor, and local hill transfers.</p>
            </div>

            <div className="bg-white p-2 rounded-[2rem] shadow-xl">
              <div className="grid gap-2 lg:grid-cols-4">
                
                {/* Trip Style Toggle */}
                <div className="p-4 border-r border-slate-100 hidden lg:block">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Trip Type</p>
                  <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                    {TRIP_TYPES.map(t => (
                      <button 
                        key={t.id} 
                        onClick={() => setTripType(t.id)}
                        className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase transition-all ${tripType === t.id ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Location Inputs */}
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-2 p-2 relative">
                  <SearchField label="Pickup" value={pickup} onChange={setPickup} icon={<MapPin className="text-blue-600" size={18}/>} placeholder="Ooty Hotel / Stand" />
                  <SearchField label="Destination" value={drop} onChange={setDrop} icon={<MapPin className="text-rose-600" size={18}/>} placeholder="Coonoor / Airport" />
                  <button 
                    onClick={swapLocations} 
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:flex h-10 w-10 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-400 hover:text-blue-600 shadow-lg z-20 transition-transform active:rotate-180"
                  >
                    <ArrowUpDown size={16} />
                  </button>
                </div>

                <div className="p-2">
                  <button 
                    onClick={handleSearch} 
                    className="w-full h-full bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95 py-4 lg:py-0"
                  >
                    <Search size={20} /> <span className="lg:hidden uppercase text-xs tracking-widest">Find Cabs</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Sub-Filters */}
              <div className="hidden lg:grid grid-cols-3 gap-6 px-8 py-5 border-t border-slate-50">
                 <SearchField label="Pickup Time" value={travelDate} onChange={setTravelDate} type="datetime-local" icon={<Calendar className="text-blue-600" size={16}/>} minimal />
                 <SearchField label="Total Guests" value={passengers} onChange={setPassengers} type="number" icon={<Users className="text-blue-600" size={16}/>} minimal />
                 <SearchField label="Large Bags" value={bags} onChange={setBags} type="number" icon={<Briefcase className="text-blue-600" size={16}/>} minimal />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- CONTENT AREA --- */}
      <div className="max-w-7xl mx-auto px-6">
        {!searchParams ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24 bg-white rounded-[3rem] border border-slate-100 shadow-sm">
             <Compass size={64} className="mx-auto text-slate-200 mb-6" />
             <h2 className="text-2xl font-black text-slate-900">Discover popular routes</h2>
             <p className="text-slate-500 mt-2 mb-10 max-w-xs mx-auto text-sm font-medium leading-relaxed">Quickly select from our most common Nilgiris transfers below.</p>
             <div className="flex flex-wrap justify-center gap-3">
                {POPULAR_ROUTES.map(r => (
                  <button 
                    key={r.to} 
                    onClick={() => { setPickup(r.from); setDrop(r.to); handleSearch(); }}
                    className="bg-slate-50 border border-slate-200 px-6 py-3 rounded-2xl text-xs font-bold text-slate-600 hover:border-blue-500 hover:text-blue-600 hover:bg-white transition-all shadow-sm"
                  >
                    {r.from} → {r.to}
                  </button>
                ))}
             </div>
          </motion.div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-3 items-start">
            
            {/* 1. Results Column */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex justify-between items-center px-4">
                <p className="text-sm font-bold text-slate-500">{availableRides.length} Fleet Options Available</p>
                <div className={`flex items-center gap-2 text-[10px] font-black uppercase px-3 py-1.5 rounded-full transition-all ${surgeMultiplier > 1.1 ? 'bg-amber-50 text-amber-600 border border-amber-100 animate-pulse' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
                  <Zap size={14} className={surgeMultiplier > 1.1 ? 'fill-amber-600' : 'fill-emerald-600'} /> 
                  {surgeMultiplier > 1.1 ? `Dynamic Surge x${surgeMultiplier.toFixed(2)}` : 'Stable Rates'}
                </div>
              </div>

              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                {availableRides.map((ride) => (
                  <motion.div 
                    layout
                    key={ride.id}
                    onClick={() => setSelectedRideId(ride.id)}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`group cursor-pointer overflow-hidden rounded-[2.5rem] border-2 transition-all duration-300 ${selectedRideId === ride.id ? 'border-blue-600 bg-blue-50/30 shadow-xl' : 'border-white bg-white hover:border-slate-200 shadow-sm'}`}
                  >
                    <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8">
                      <div className="w-full md:w-56 h-40 rounded-2xl overflow-hidden relative bg-slate-50">
                        <img src={ride.image} alt={ride.name} className="w-full h-full object-contain p-4 group-hover:scale-110 transition-transform duration-700" />
                        <div className="absolute top-4 left-4 bg-slate-900 text-white text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest">{ride.category}</div>
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <h3 className="text-2xl font-black text-slate-900 leading-none">{ride.name}</h3>
                            <p className="text-xs font-bold text-slate-400 mt-2 flex items-center gap-1.5 uppercase tracking-widest">
                               <ShieldCheck size={14} className="text-emerald-500" /> {ride.tag}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-3xl font-black text-slate-900 leading-none">{formatCurrency(ride.dynamicPrice)}</p>
                            <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest">Est. Fare</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                          <RideStat icon={<Users size={16}/>} val={`${ride.seats} Seats`} />
                          <RideStat icon={<Briefcase size={16}/>} val={`${ride.bags} Bags`} />
                          <RideStat icon={<Star size={16} className="fill-yellow-400 text-yellow-400"/>} val={`${ride.rating}`} />
                          <RideStat icon={<CheckCircle2 size={16}/>} val="AC" />
                        </div>

                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-widest">
                           <Info size={12} /> Includes Fuel, Driver & Taxes
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
                </AnimatePresence>
              </div>
            </div>

            {/* 2. Sticky Summary Column */}
            <div className="lg:col-span-1 h-full">
              <div className="sticky top-28 bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl border border-white/5">
                <div className="flex items-center gap-3 mb-8 border-b border-white/10 pb-6">
                  <div className="bg-blue-600 p-2 rounded-xl"><Zap size={20} className="fill-blue-400" /></div>
                  <h4 className="text-xl font-black tracking-tight">Booking Details</h4>
                </div>
                
                <div className="space-y-6 mb-12">
                  <SummaryItem label="Route Map" value={`${searchParams.pickup} → ${searchParams.drop}`} icon={<MapPin size={16}/>} />
                  <SummaryItem label="Scheduled At" value={new Date(searchParams.travelDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} icon={<Calendar size={16}/>} />
                  <SummaryItem label="Quantity" value={`${searchParams.passengers} Guests, ${searchParams.bags} Bags`} icon={<Users size={16}/>} />
                  <SummaryItem label="Selected Vehicle" value={selectedRide?.name || "Pending..."} icon={<Car size={16}/>} />
                </div>

                <div className="bg-white/5 rounded-[2rem] p-7 mb-10 border border-white/10 backdrop-blur-sm">
                  <div className="flex justify-between items-end mb-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Estimated Total</p>
                    {surgeMultiplier > 1.15 && <span className="text-[8px] font-black bg-amber-500 text-slate-900 px-2 py-0.5 rounded shadow-sm">PEAK SURGE</span>}
                  </div>
                  <p className="text-5xl font-black text-white tracking-tighter">{formatCurrency(selectedRide?.dynamicPrice || 0)}</p>
                  <p className="text-[9px] text-slate-500 mt-3 italic leading-relaxed">Price may adjust based on actual parking & toll charges.</p>
                </div>

                <button 
                  onClick={handleContinue}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-5 rounded-2xl shadow-xl shadow-blue-900/30 flex items-center justify-center gap-3 transition-all active:scale-95 group"
                >
                  SECURE BOOKING <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
                
                <p className="mt-8 flex items-center gap-2 justify-center text-[9px] font-black text-white/20 uppercase tracking-[0.3em]">
                  <ShieldCheck size={14} /> 256-Bit SSL Secured
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function SearchField({ label, value, onChange, type = "text", icon, placeholder, minimal = false }) {
  return (
    <div className={`${minimal ? 'flex-1' : 'bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4'} transition-all focus-within:ring-2 focus-within:ring-blue-600/10`}>
      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 flex items-center gap-2">
        {icon} {label}
      </p>
      <input 
        type={type} 
        value={value} 
        onChange={e => onChange(e.target.value)} 
        placeholder={placeholder}
        className="w-full bg-transparent font-black text-slate-900 outline-none text-sm placeholder:text-slate-300" 
      />
    </div>
  );
}

function RideStat({ icon, val }) {
  return (
    <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
      <span className="text-blue-500 bg-blue-50 p-1.5 rounded-lg">{icon}</span> {val}
    </div>
  );
}

function SummaryItem({ label, value, icon }) {
  return (
    <div className="flex gap-4 group">
      <div className="mt-1 text-blue-400 bg-white/5 p-2 rounded-xl transition-all group-hover:bg-blue-600 group-hover:text-white group-hover:rotate-6">{icon}</div>
      <div className="overflow-hidden">
        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-sm font-black text-white truncate group-hover:text-blue-400 transition-colors">{value}</p>
      </div>
    </div>
  );
}
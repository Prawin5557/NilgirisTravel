import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star, Wifi, BatteryCharging, MapPin, Filter,
  Coffee, Tv, Armchair, Search, Calendar, ChevronRight, Info,
  Map, User, Phone, Zap, Clock, ShieldCheck, X, Trash2
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getBuses, getBusSeats } from "../services/busService";
import { formatCurrency } from "../utils/invoice";
import { validators, validateRouteSearch } from "../utils/validators";

// --- UTILS ---
function formatDuration(start, end) {
  if (!start || !end) return "N/A";
  const [startH, startM] = start.split(":").map(Number);
  const [endH, endM] = end.split(":").map(Number);
  let minutes = (endH * 60 + endM) - (startH * 60 + startM);
  if (minutes < 0) minutes += 24 * 60; // Overnight handler
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}

export default function Bus() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  // --- STATE WIRING ---
  const [search, setSearch] = useState({ 
    from: "Ooty", 
    to: "Chennai", 
    date: new Date(Date.now() + 86400000).toISOString().slice(0, 10) 
  });
  
  const [filters, setFilters] = useState({ ac: false, sleeper: false, rating: 0 });
  const [sortBy, setSortBy] = useState("price");
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedBusId, setExpandedBusId] = useState(null);

  // 1. DATA WIRING: Load Buses
  const loadBuses = async () => {
    // Validation Wiring
    const error = validateRouteSearch(search.from, search.to);
    if (error) return toast.error(error);

    setLoading(true);
    try {
      const response = await getBuses(search);
      setBuses(response || []);
      if (response?.length > 0) {
        toast.success(`Found ${response.length} services for your route.`);
      }
    } catch (err) {
      toast.error("Bus service is temporarily offline.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadBuses(); }, []);

  // 2. FILTER & SORT WIRING
  const filteredBuses = useMemo(() => {
    return [...buses]
      .filter((bus) => {
        const acMatch = !filters.ac || bus.busType.toLowerCase().includes("a/c");
        const sleeperMatch = !filters.sleeper || bus.busType.toLowerCase().includes("sleeper");
        const ratingMatch = Number(bus.rating || 0) >= filters.rating;
        return acMatch && sleeperMatch && ratingMatch;
      })
      .sort((a, b) => {
        if (sortBy === "price") return a.price - b.price;
        if (sortBy === "rating") return Number(b.rating || 0) - Number(a.rating || 0);
        return 0;
      });
  }, [buses, filters, sortBy]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 pt-24 md:pt-32">
      
      {/* --- HERO / SEARCH PANEL --- */}
      <div className="max-w-7xl mx-auto px-6 mb-12">
        <div className="bg-slate-900 rounded-[3rem] p-8 md:p-12 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
          
          <div className="relative z-10">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center lg:text-left">
              <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4">
                Mountain <span className="text-blue-500">Connect.</span>
              </h1>
              <p className="text-slate-400 font-medium">Verified daily bus routes from Ooty to South India's major hubs.</p>
            </motion.div>

            <div className="grid gap-4 bg-white p-3 rounded-[2.5rem] shadow-xl lg:grid-cols-4 items-center">
              <SearchInput 
                label="Departure" value={search.from} 
                icon={<MapPin className="text-blue-600" size={18}/>} 
                onChange={(val) => setSearch({...search, from: val})} 
              />
              <SearchInput 
                label="Destination" value={search.to} 
                icon={<MapPin className="text-rose-600" size={18}/>} 
                onChange={(val) => setSearch({...search, to: val})} 
              />
              <div className="flex items-center gap-4 px-6 py-2 border-l border-slate-100">
                <Calendar className="text-blue-600" size={18} />
                <div className="flex-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Date</p>
                  <input 
                    type="date" value={search.date} 
                    onChange={(e) => setSearch({...search, date: e.target.value})} 
                    className="font-bold text-slate-900 outline-none w-full bg-transparent text-sm cursor-pointer" 
                  />
                </div>
              </div>
              <button onClick={loadBuses} className="bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-2 active:scale-95 shadow-lg shadow-blue-500/20">
                <Search size={18} /> SEARCH BUSES
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-8 lg:grid-cols-12">
        
        {/* --- FILTERS SIDEBAR --- */}
        <aside className="lg:col-span-3">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm sticky top-32">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
                <Filter size={16} className="text-blue-600" /> Refine
              </h3>
              <button onClick={() => setFilters({ac: false, sleeper: false, rating: 0})} className="text-[10px] font-black text-blue-600 hover:underline">Reset</button>
            </div>
            
            <div className="space-y-5">
              <FilterCheckbox label="AC Services" checked={filters.ac} onChange={(val) => setFilters({...filters, ac: val})} />
              <FilterCheckbox label="Sleeper Berths" checked={filters.sleeper} onChange={(val) => setFilters({...filters, sleeper: val})} />
              
              <div className="pt-6 border-t border-slate-100">
                <label className="text-[10px] font-black uppercase text-slate-400 block mb-3 tracking-widest">Min. Rating</label>
                <div className="grid grid-cols-2 gap-2">
                  {[4, 3].map(r => (
                    <button 
                      key={r}
                      onClick={() => setFilters({...filters, rating: r === filters.rating ? 0 : r})}
                      className={`py-2.5 rounded-xl border-2 transition-all font-black text-xs ${filters.rating === r ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white border-slate-50 text-slate-500'}`}
                    >
                      {r}+ Stars
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* --- BUS LISTINGS --- */}
        <main className="lg:col-span-9 space-y-6">
          <div className="flex justify-between items-center px-4">
            <p className="text-sm font-bold text-slate-500">{filteredBuses.length} Services Available</p>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sort by:</span>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-xs font-black outline-none cursor-pointer hover:border-blue-500 transition-colors">
                <option value="price">Lowest Price</option>
                <option value="rating">Passenger Rating</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => <div key={i} className="h-48 bg-white border border-slate-100 animate-pulse rounded-[2.5rem]" />)}
            </div>
          ) : filteredBuses.length === 0 ? (
            <div className="text-center py-24 bg-white rounded-[3rem] border border-slate-200 shadow-sm">
               <Zap size={64} className="mx-auto text-slate-100 mb-4" />
               <h3 className="text-xl font-black text-slate-900">No buses found</h3>
               <p className="text-slate-500 text-sm mt-2">Try changing your route or clearing the filters.</p>
            </div>
          ) : filteredBuses.map((bus) => (
            <motion.div 
              layout
              key={bus.id} 
              className={`bg-white rounded-[2.5rem] border transition-all duration-300 overflow-hidden ${expandedBusId === bus.id ? 'border-blue-600 shadow-2xl shadow-blue-900/10' : 'border-slate-100 hover:border-blue-300 shadow-sm'}`}
            >
              <div className="p-6 md:p-10 flex flex-col md:flex-row gap-8">
                {/* Information Column */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-6">
                    <h2 className="text-2xl font-black text-slate-900 leading-none">{bus.name}</h2>
                    <span className="bg-blue-600 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest italic">{bus.busType}</span>
                  </div>
                  
                  <div className="flex items-center justify-between mb-8 max-w-md">
                    <div>
                      <p className="text-2xl font-black text-slate-900">{bus.departureTime}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{bus.from}</p>
                    </div>
                    <div className="flex-1 px-10 relative">
                      <div className="text-center mb-1">
                         <span className="text-[9px] font-black text-blue-600 uppercase tracking-[0.3em]">{formatDuration(bus.departureTime, bus.arrivalTime)}</span>
                      </div>
                      <div className="w-full h-px bg-slate-200 relative">
                        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-300" />
                        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-2 h-2 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.5)]" />
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-slate-900">{bus.arrivalTime}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{bus.to}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl text-xs font-black border border-emerald-100">
                      <Star size={14} className="fill-emerald-600" /> {bus.rating}
                    </div>
                    <div className="flex items-center gap-4 text-slate-300">
                      <Wifi size={18} /> <BatteryCharging size={18} /> <Tv size={18} />
                    </div>
                  </div>
                </div>

                {/* Price/Action Column */}
                <div className="md:w-56 md:border-l md:border-slate-100 md:pl-10 flex flex-col justify-center text-center md:text-right">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Seats from</p>
                  <p className="text-4xl font-black text-slate-900 mb-6">{formatCurrency(bus.price)}</p>
                  <button 
                    onClick={() => setExpandedBusId(expandedBusId === bus.id ? null : bus.id)}
                    className={`py-4 px-8 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl active:scale-95 ${
                      expandedBusId === bus.id 
                        ? "bg-slate-900 text-white" 
                        : "bg-blue-600 text-white hover:bg-blue-700 hover:-translate-y-1"
                    }`}
                  >
                    {expandedBusId === bus.id ? "Close Selection" : "Select Seats"}
                  </button>
                  <p className="text-[10px] font-bold text-rose-500 mt-4 flex items-center justify-center md:justify-end gap-1.5">
                    <Zap size={12} className="fill-rose-500 animate-pulse" /> {bus.availableSeats} Berths Left
                  </p>
                </div>
              </div>

              {/* EXPANDED PANEL WIRING */}
              <AnimatePresence>
                {expandedBusId === bus.id && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }} 
                    animate={{ height: 'auto', opacity: 1 }} 
                    exit={{ height: 0, opacity: 0 }}
                    className="bg-slate-50 border-t border-slate-100 overflow-hidden"
                  >
                    <SeatSelector bus={bus} searchDate={search.date} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </main>
      </div>
    </div>
  );
}

// --- MASTER SUB-COMPONENT: SEAT SELECTOR ---

function SeatSelector({ bus, searchDate }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seats, setSeats] = useState([]);
  const [boarding, setBoarding] = useState(bus.boardingPoints?.[0] || null);
  const [dropping, setDropping] = useState(bus.droppingPoints?.[0] || null);
  const [passenger, setPassenger] = useState({ name: "", phone: "" });

  // 1. DATA WIRING: Load Seat Map
  useEffect(() => {
    getBusSeats(bus.id).then(res => {
      setSeats(res || []);
      setLoading(false);
    });
  }, [bus.id]);

  // 2. TOGGLE LOGIC
  const toggleSeat = (seat) => {
    if (seat.status === "Booked") return;
    const isSelected = selectedSeats.find(s => s.id === seat.id);
    if (isSelected) {
      setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
    } else {
      if (selectedSeats.length >= 6) return toast.error("Maximum 6 seats allowed per booking.");
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const total = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  // 3. FINAL WIRING: Handover to Billing
  const handleBooking = () => {
    if (!isAuthenticated) {
      toast.info("Identification Required", { description: "Please sign in to proceed with booking." });
      return navigate("/login", { state: { from: "/bus" } });
    }

    if (selectedSeats.length === 0) return toast.error("Please select at least one seat.");
    
    // Using Unified Validation logic
    const phoneCheck = validators.phone(passenger.phone);
    const nameCheck = validators.name(passenger.name);

    if (!nameCheck.valid) return toast.error(nameCheck.message);
    if (!phoneCheck.valid) return toast.error(phoneCheck.message);
    if (!boarding || !dropping) return toast.error("Select pickup and drop points.");

    // SUCCESS: Construct final state for Billing Page
    navigate("/billing", {
      state: {
        type: "Bus",
        busId: bus.id,
        title: `${bus.name} - ${bus.busType}`,
        location: `${bus.from} to ${bus.to}`,
        travelDate: searchDate,
        travelDateLabel: `${new Date(searchDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} at ${bus.departureTime}`,
        seatIds: selectedSeats.map(s => s.seatNumber),
        travelers: selectedSeats.length,
        totalAmount: total,
        passengerName: nameCheck.value,
        passengerPhone: phoneCheck.value,
        boarding: boarding.name,
        dropping: dropping.name
      }
    });
  };

  return (
    <div className="grid lg:grid-cols-12">
      
      {/* Visual Seat Map */}
      <div className="lg:col-span-8 p-8 md:p-12 bg-white border-r border-slate-100">
        <div className="flex justify-between items-center mb-10">
          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Armchair size={14} className="text-blue-600" /> Deck Map
          </h4>
          <div className="bg-slate-100 px-4 py-1.5 rounded-lg text-[10px] font-black text-slate-500 uppercase tracking-widest">
            Front (Driver Side)
          </div>
        </div>
        
        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center gap-3">
             <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
             <p className="text-xs font-bold text-slate-400 uppercase">Fetching Availability...</p>
          </div>
        ) : (
          <div className="max-w-md mx-auto border-2 border-slate-50 rounded-[3rem] p-10 bg-slate-50/30 shadow-inner">
            <div className="grid grid-cols-4 gap-4">
              {seats.map((seat) => (
                <button
                  key={seat.id}
                  onClick={() => toggleSeat(seat)}
                  className={`h-14 rounded-2xl border-2 transition-all flex items-center justify-center font-black text-[10px] ${
                    seat.status === "Booked" ? "bg-slate-200 border-slate-200 text-slate-400 cursor-not-allowed" :
                    selectedSeats.find(s => s.id === seat.id) ? "bg-blue-600 border-blue-600 text-white shadow-xl scale-105" :
                    "bg-white border-slate-200 text-slate-700 hover:border-blue-600"
                  }`}
                >
                  {seat.seatNumber}
                </button>
              ))}
            </div>
            
            <div className="mt-14 flex justify-center gap-8 text-[10px] font-black uppercase text-slate-400 tracking-widest">
               <div className="flex items-center gap-2"><div className="w-4 h-4 bg-white border border-slate-200 rounded" /> Available</div>
               <div className="flex items-center gap-2"><div className="w-4 h-4 bg-blue-600 rounded" /> Selected</div>
               <div className="flex items-center gap-2"><div className="w-4 h-4 bg-slate-200 rounded" /> Booked</div>
            </div>
          </div>
        )}
      </div>

      {/* Passenger Details & Summary */}
      <div className="lg:col-span-4 p-8 md:p-10 flex flex-col justify-between h-full bg-slate-50/50">
        <div className="space-y-10">
          <section>
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">1. Traveler Details</h4>
            <div className="space-y-3">
               <PassengerInput icon={<User size={16}/>} placeholder="Full Guest Name" value={passenger.name} onChange={v => setPassenger({...passenger, name: v})} />
               <PassengerInput icon={<Phone size={16}/>} type="tel" placeholder="Primary Phone" value={passenger.phone} onChange={v => setPassenger({...passenger, phone: v})} />
            </div>
          </section>

          <section>
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">2. Journey Nodes</h4>
            <div className="space-y-4">
               <PointSelector label="Boarding Point" points={bus.boardingPoints} value={boarding} onChange={setBoarding} />
               <PointSelector label="Dropping Point" points={bus.droppingPoints} value={dropping} onChange={setDropping} />
            </div>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-200">
          <div className="flex justify-between items-end mb-8">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{selectedSeats.length} Seat(s) Chosen</p>
              <p className="text-4xl font-black text-blue-600">{formatCurrency(total)}</p>
            </div>
            <div className="bg-blue-600/10 p-3 rounded-2xl text-blue-600">
               <ShieldCheck size={28} />
            </div>
          </div>
          
          <button 
            onClick={handleBooking}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-blue-900/20 transition-all flex items-center justify-center gap-2 group active:scale-95"
          >
            PROCEED TO CHECKOUT <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}

// --- UI ATOMS ---

function SearchInput({ label, value, icon, onChange }) {
  return (
    <div className="flex items-center gap-4 px-6 py-2">
      {icon}
      <div className="flex-1">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
        <input 
          value={value} 
          onChange={(e) => onChange(e.target.value)} 
          className="font-black text-slate-900 outline-none w-full bg-transparent text-sm" 
          placeholder="Location"
        />
      </div>
    </div>
  );
}

function FilterCheckbox({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group">
      <div className={`w-5 h-5 rounded-lg border-2 transition-all flex items-center justify-center ${checked ? "bg-blue-600 border-blue-600 shadow-md shadow-blue-100" : "border-slate-200 group-hover:border-blue-400"}`}>
        {checked && <div className="w-1 h-2.5 border-r-2 border-b-2 border-white rotate-45 mb-0.5" />}
      </div>
      <input type="checkbox" className="hidden" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span className={`text-[11px] font-black uppercase tracking-wider ${checked ? "text-slate-900" : "text-slate-400 group-hover:text-slate-600"}`}>{label}</span>
    </label>
  );
}

function PassengerInput({ icon, placeholder, value, onChange, type="text" }) {
  return (
    <div className="relative group bg-white border border-slate-200 rounded-2xl focus-within:border-blue-500 transition-all">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500">{icon}</div>
      <input 
        type={type} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)}
        className="w-full bg-transparent p-4 pl-12 rounded-2xl text-sm font-bold text-slate-900 outline-none"
      />
    </div>
  );
}

function PointSelector({ label, points, value, onChange }) {
  return (
    <div className="space-y-1.5">
      <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">{label}</p>
      <select 
        className="w-full bg-white border border-slate-200 p-4 rounded-2xl text-xs font-bold text-slate-900 outline-none cursor-pointer hover:border-blue-500 transition-colors"
        value={value?.id}
        onChange={e => onChange(points.find(p => p.id === Number(e.target.value)))}
      >
        {points?.map(p => <option key={p.id} value={p.id}>{p.time} - {p.name}</option>)}
      </select>
    </div>
  );
}
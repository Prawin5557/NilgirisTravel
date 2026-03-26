import React, { useEffect, useMemo, useState, forwardRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  ShieldCheck,
  ChevronDown,
  LayoutGrid,
  List,
  SlidersHorizontal,
  ArrowUpRight,
  Search,
  MapPin,
  CircleDollarSign,
  Hotel as HotelIcon,
  X,
  Heart,
  Compass
} from "lucide-react";
import { getProperties } from "../services/propertyService";
import { useWishlist } from "../context/WishlistContext";
import { formatCurrency } from "../utils/invoice";

// 1. DATA NORMALIZATION WIRING
const mapProperty = (property) => ({
  id: property.id,
  title: property.name,
  location: property.location,
  price: Number(property.priceFrom) || 0,
  oldPrice: property.priceFrom ? Math.round(Number(property.priceFrom) * 1.25) : 0,
  rating: Number(property.rating) || 0,
  reviews: property.reviewCount || 0,
  type: property.type || "Stay",
  image: property.imageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945",
  tag: property.isFeatured ? "Featured" : "Verified Stay",
  isVerified: property.status === "Active",
});

export default function Hotels() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // WIRING: Initial search state from Home/Navbar
  const initialSearch = location.state || { location: "", guests: "1" };
  
  const [searchQuery, setSearchQuery] = useState(initialSearch.location);
  const [filters, setFilters] = useState({
    price: 30000,
    rating: 0,
    type: "All",
  });
  const [sort, setSort] = useState("Recommended");
  const [viewType, setViewType] = useState("grid");
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 2. DATA FETCHING WIRING
  useEffect(() => {
    let isMounted = true;
    const loadProperties = async () => {
      try {
        setLoading(true);
        const response = await getProperties();
        if (isMounted) {
          setProperties(response.map(mapProperty));
        }
      } catch (err) {
        if (isMounted) setError("Could not load hotel inventory.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadProperties();
    return () => { isMounted = false; };
  }, []);

  // 3. LOGIC WIRING: Complex Filter + Search + Sort
  const filteredHotels = useMemo(() => {
    return properties
      .filter((hotel) => {
        const query = searchQuery.trim().toLowerCase();
        const searchMatch = query === "" || 
                           hotel.location.toLowerCase().includes(query) || 
                           hotel.title.toLowerCase().includes(query);

        const priceMatch = hotel.price <= filters.price;
        const ratingMatch = hotel.rating >= filters.rating;
        const typeMatch = filters.type === "All" || hotel.type === filters.type;

        return searchMatch && priceMatch && ratingMatch && typeMatch;
      })
      .sort((a, b) => {
        if (sort === "Price: Low to High") return a.price - b.price;
        if (sort === "Price: High to Low") return b.price - a.price;
        if (sort === "Top Rated") return b.rating - a.rating;
        return 0;
      });
  }, [filters, properties, searchQuery, sort]);

  const resetFilters = () => {
    setFilters({ price: 30000, rating: 0, type: "All" });
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      
      {/* --- STICKY SEARCH BAR --- */}
      <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur-xl pt-24 pb-6 px-6 shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
          <div className="w-full max-w-xl">
            <div className="group relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={20} />
              <input
                type="text"
                placeholder="Search by area or property name..."
                className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-14 pr-12 font-bold text-slate-800 outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900">
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          <div className="flex w-full items-center justify-between gap-4 md:w-auto">
            {/* View Toggle Wiring */}
            <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200 shadow-inner">
              <button 
                onClick={() => setViewType("grid")} 
                className={`rounded-lg p-2.5 transition-all ${viewType === "grid" ? "bg-white text-blue-600 shadow-md" : "text-slate-400 hover:text-slate-600"}`}
              >
                <LayoutGrid size={20} />
              </button>
              <button 
                onClick={() => setViewType("list")} 
                className={`rounded-lg p-2.5 transition-all ${viewType === "list" ? "bg-white text-blue-600 shadow-md" : "text-slate-400 hover:text-slate-600"}`}
              >
                <List size={20} />
              </button>
            </div>

            {/* Sort Selection */}
            <div className="relative">
              <select 
                className="appearance-none cursor-pointer rounded-xl border border-slate-200 bg-white pl-5 pr-10 py-3.5 text-sm font-black text-slate-700 outline-none hover:border-blue-500 transition-colors" 
                onChange={(e) => setSort(e.target.value)} 
                value={sort}
              >
                <option>Recommended</option>
                <option>Top Rated</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
              <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-12 grid max-w-7xl gap-10 px-6 lg:grid-cols-12">
        {/* --- FILTER SIDEBAR --- */}
        <aside className="lg:col-span-3 h-fit lg:sticky lg:top-48">
          <div className="rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-10 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-900">
                <SlidersHorizontal size={16} className="text-blue-600" /> Filters
              </h3>
              <button onClick={resetFilters} className="text-[10px] font-black uppercase tracking-widest text-blue-600 hover:text-blue-800 transition">
                Clear all
              </button>
            </div>

            <FilterSection title="Budget Range" icon={<CircleDollarSign size={14} />}>
              <div className="flex justify-between items-end mb-4">
                <p className="text-xl font-black text-slate-900">₹{filters.price.toLocaleString()}</p>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Max / Night</span>
              </div>
              <input
                type="range"
                min="1000"
                max="30000"
                step="500"
                value={filters.price}
                onChange={(e) => setFilters({ ...filters, price: Number(e.target.value) })}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-100 accent-blue-600"
              />
              <div className="flex justify-between mt-2 text-[9px] font-bold text-slate-300 uppercase tracking-widest px-1">
                <span>₹1k</span>
                <span>₹30k+</span>
              </div>
            </FilterSection>

            <FilterSection title="Guest Rating" icon={<Star size={14} />}>
               <div className="flex flex-wrap gap-2 mt-2">
                 {[4.5, 4, 3].map(val => (
                   <button
                    key={val}
                    onClick={() => setFilters({...filters, rating: val === filters.rating ? 0 : val})}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${filters.rating === val ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
                   >
                     {val}+ Stars
                   </button>
                 ))}
               </div>
            </FilterSection>

            <FilterSection title="Accommodation Type" icon={<HotelIcon size={14} />}>
              <div className="space-y-3">
                {["All", "Hotel", "Resort", "Villa", "Homestay"].map((type) => (
                  <label key={type} className="group flex cursor-pointer items-center justify-between">
                    <span className={`text-sm font-bold transition-colors ${filters.type === type ? "text-blue-600" : "text-slate-500 group-hover:text-slate-900"}`}>{type}</span>
                    <input
                      type="radio"
                      name="type"
                      checked={filters.type === type}
                      onChange={() => setFilters({ ...filters, type })}
                      className="h-4 w-4 border-slate-300 text-blue-600 focus:ring-blue-500 transition-all cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </FilterSection>

            <div className="mt-10 rounded-[2rem] border border-emerald-100 bg-emerald-50/50 p-6">
              <div className="mb-2 flex items-center gap-2 text-emerald-700">
                <ShieldCheck size={18} />
                <span className="text-[10px] font-black uppercase tracking-widest">Trust Protocol</span>
              </div>
              <p className="text-[10px] font-bold leading-relaxed text-emerald-600/70 uppercase tracking-wider">
                All mountain stays are manually verified by Nilgiris Travel agents.
              </p>
            </div>
          </div>
        </aside>

        {/* --- MAIN PROPERTY LISTING --- */}
        <main className="lg:col-span-9">
          {loading ? (
            <div className={`grid gap-8 ${viewType === "grid" ? "md:grid-cols-2" : "grid-cols-1"}`}>
              {[1, 2, 3, 4].map((i) => <div key={i} className="h-[420px] animate-pulse rounded-[2.5rem] bg-slate-200" />)}
            </div>
          ) : error ? (
            <div className="rounded-[3rem] border border-rose-100 bg-white py-24 text-center">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Catalog Unavailable</h3>
              <p className="font-bold text-slate-400 mt-2">{error}</p>
              <button onClick={() => window.location.reload()} className="mt-8 px-6 py-3 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg">Reconnect Service</button>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {filteredHotels.length > 0 ? (
                <motion.div layout className={`grid gap-8 ${viewType === "grid" ? "md:grid-cols-2" : "grid-cols-1"}`}>
                  {filteredHotels.map((hotel) => (
                    <HotelCard 
                      key={hotel.id} 
                      hotel={hotel} 
                      viewType={viewType} 
                      onClick={() => navigate(`/details/${hotel.id}`)} 
                    />
                  ))}
                </motion.div>
              ) : (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-[3rem] border-2 border-dashed border-slate-200 bg-white py-32 text-center">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
                    <Compass size={40} strokeWidth={1.5} />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 mb-2">No matching escapes found</h3>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 max-w-xs mx-auto leading-relaxed">Try adjusting your budget slider or searching for a different area in Ooty.</p>
                  <button onClick={resetFilters} className="mt-8 bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100">Reset Search</button>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  );
}

// --- WIRED HOTEL CARD SUB-COMPONENT ---

const HotelCard = forwardRef(({ hotel, viewType, onClick }, ref) => {
  const isList = viewType === "list";
  const { toggleWishlist, isInWishlist } = useWishlist();
  const active = isInWishlist(hotel.id);

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -8 }}
      onClick={onClick}
      className={`group flex cursor-pointer overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white shadow-sm transition-all duration-500 hover:shadow-2xl ${isList ? "flex-col md:flex-row" : "flex-col h-full"}`}
    >
      {/* Image Area */}
      <div className={`relative overflow-hidden ${isList ? "md:w-[40%] min-h-[280px]" : "h-64"}`}>
        <img src={hotel.image} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" alt={hotel.title} />
        
        {/* Badges Wiring */}
        <div className="absolute left-6 top-6 flex flex-col gap-2">
          <span className="rounded-xl bg-white/95 backdrop-blur-md px-4 py-2 text-[9px] font-black uppercase tracking-widest text-blue-600 shadow-xl shadow-blue-900/10 border border-white">
            {hotel.tag}
          </span>
        </div>

        {/* Wishlist Wiring */}
        <button 
          onClick={(e) => { e.stopPropagation(); toggleWishlist(hotel); }}
          className={`absolute right-6 top-6 p-3 rounded-2xl transition-all shadow-xl backdrop-blur-md border ${active ? 'bg-rose-500 border-rose-400 text-white' : 'bg-white/80 border-white/40 text-slate-400 hover:text-rose-500 hover:bg-white'}`}
        >
          <Heart size={18} fill={active ? "white" : "none"} />
        </button>
      </div>

      {/* Content Area */}
      <div className="flex flex-1 flex-col p-8">
        <div className="mb-4">
          <div className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-blue-600">
            <div className="flex items-center bg-blue-50 px-2 py-0.5 rounded-md">
              <Star size={10} className="fill-current mr-1" /> {hotel.rating || "New"}
            </div>
            <span className="text-slate-300">•</span>
            <span className="text-slate-400">{hotel.reviews} Verified Reviews</span>
          </div>
          <h3 className="text-2xl font-black leading-tight text-slate-900 transition-colors group-hover:text-blue-600 line-clamp-1">{hotel.title}</h3>
          <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-widest">
            <MapPin size={14} className="text-blue-500" /> {hotel.location}
          </p>
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-slate-50 pt-6">
          <div>
            {hotel.oldPrice > hotel.price && (
              <span className="text-xs font-bold text-slate-300 line-through tracking-widest uppercase">₹{hotel.oldPrice.toLocaleString()}</span>
            )}
            <p className="text-3xl font-black text-slate-900 tracking-tighter">
              ₹{hotel.price.toLocaleString()}
              <span className="ml-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">/ night</span>
            </p>
          </div>
          <div className="rounded-2xl bg-slate-900 p-4 text-white transition-all group-hover:bg-blue-600 group-hover:rotate-6 shadow-xl shadow-slate-200">
            <ArrowUpRight size={22} />
          </div>
        </div>
      </div>
    </motion.div>
  );
});

function FilterSection({ title, icon, children }) {
  return (
    <div className="mb-10 last:mb-0">
      <h4 className="mb-5 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">
        <span className="text-blue-600">{icon}</span> {title}
      </h4>
      {children}
    </div>
  );
}
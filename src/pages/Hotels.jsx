import React, { useEffect, useMemo, useState, forwardRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  ShieldCheck,
  Filter,
  ChevronDown,
  LayoutGrid,
  List,
  SlidersHorizontal,
  ArrowUpRight,
  Search,
} from "lucide-react";
import { getProperties } from "../services/propertyService";

const mapProperty = (property) => ({
  id: property.id,
  title: property.name,
  location: property.location,
  price: property.priceFrom || 0,
  oldPrice: property.priceFrom ? Math.round(property.priceFrom * 1.25) : 0,
  rating: property.rating || 0,
  reviews: property.reviewCount || 0,
  type: property.type || "Stay",
  image: property.imageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945",
  tag: property.isFeatured ? "Featured" : "Live Now",
  isVerified: property.status === "Active",
});

export default function Hotels() {
  const location = useLocation();
  const navigate = useNavigate();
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

  useEffect(() => {
    let isMounted = true;

    const loadProperties = async () => {
      try {
        const response = await getProperties();
        if (isMounted) {
          setProperties(response.map(mapProperty));
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.response?.data?.error || "Properties could not be loaded.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProperties();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredHotels = useMemo(() => {
    return properties
      .filter((hotel) => {
        const query = searchQuery.trim().toLowerCase();
        const searchMatch =
          query === "" ||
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

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      <div className="sticky top-0 z-40 border-b bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 py-4 md:flex-row">
          <div className="w-full max-w-md flex-1">
            <div className="group relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-600" size={18} />
              <input
                type="text"
                placeholder="Search location or hotel name..."
                className="w-full rounded-2xl border border-slate-100 bg-slate-50 py-3 pl-12 pr-4 font-bold text-slate-800 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/5"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex w-full items-center justify-between gap-4 md:w-auto md:justify-end">
            <div className="hidden rounded-xl bg-slate-100 p-1 lg:flex">
              <button onClick={() => setViewType("grid")} className={`rounded-lg p-2 transition ${viewType === "grid" ? "bg-white text-blue-600 shadow-sm" : "text-slate-400"}`}><LayoutGrid size={18} /></button>
              <button onClick={() => setViewType("list")} className={`rounded-lg p-2 transition ${viewType === "list" ? "bg-white text-blue-600 shadow-sm" : "text-slate-400"}`}><List size={18} /></button>
            </div>

            <select className="cursor-pointer rounded-xl border-none bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20" onChange={(e) => setSort(e.target.value)} value={sort}>
              <option>Recommended</option>
              <option>Top Rated</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 grid max-w-7xl gap-10 px-6 lg:grid-cols-12">
        <aside className="h-fit space-y-8 lg:sticky lg:top-32 lg:col-span-3">
          <div className="rounded-[2rem] border border-slate-100 bg-white p-8 shadow-sm">
            <div className="mb-8 flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-900">Filters</h3>
              <button onClick={() => { setFilters({ price: 30000, rating: 0, type: "All" }); setSearchQuery(""); }} className="text-[10px] font-black uppercase tracking-widest text-blue-600 hover:underline">
                Clear All
              </button>
            </div>

            <FilterSection title="Budget">
              <p className="mb-4 text-sm font-bold text-slate-600">Up to ₹{filters.price.toLocaleString("en-IN")}</p>
              <input
                type="range"
                min="1000"
                max="30000"
                step="500"
                value={filters.price}
                onChange={(e) => setFilters({ ...filters, price: Number(e.target.value) })}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-100 accent-blue-600"
              />
            </FilterSection>

            <FilterSection title="Property Type">
              {["All", "Hotel", "Resort", "Villa", "Homestay"].map((type) => (
                <label key={type} className="group mb-3 flex cursor-pointer items-center gap-3">
                  <input
                    type="radio"
                    name="type"
                    checked={filters.type === type}
                    onChange={() => setFilters({ ...filters, type })}
                    className="h-4 w-4 border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-bold text-slate-500 transition-colors group-hover:text-blue-600">{type}</span>
                </label>
              ))}
            </FilterSection>

            <div className="mt-8 rounded-[1.5rem] border border-blue-100 bg-blue-50 p-6">
              <div className="mb-2 flex items-center gap-3 text-blue-700">
                <ShieldCheck size={20} />
                <span className="text-xs font-black uppercase tracking-wider">Verified Stays</span>
              </div>
              <p className="text-[10px] font-bold leading-relaxed text-blue-600">Live properties and inventory synced from the platform.</p>
            </div>
          </div>
        </aside>

        <main className="lg:col-span-9">
          {loading ? (
            <div className={`grid gap-8 ${viewType === "grid" ? "md:grid-cols-2" : "grid-cols-1"}`}>
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-[420px] animate-pulse rounded-[2.5rem] bg-white" />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-[3rem] border border-rose-100 bg-white py-24 text-center">
              <h3 className="mb-1 text-xl font-black text-slate-900">Unable to load properties</h3>
              <p className="font-bold text-slate-400">{error}</p>
            </div>
          ) : (
            <>
              <motion.div layout className={`grid gap-8 ${viewType === "grid" ? "md:grid-cols-2" : "grid-cols-1"}`}>
                <AnimatePresence mode="popLayout">
                  {filteredHotels.map((hotel) => (
                    <HotelCard key={hotel.id} hotel={hotel} viewType={viewType} onClick={() => navigate(`/details/${hotel.id}`)} />
                  ))}
                </AnimatePresence>
              </motion.div>

              {filteredHotels.length === 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-[3rem] border-2 border-dashed border-slate-200 bg-white py-24 text-center">
                  <SlidersHorizontal size={48} className="mx-auto mb-4 text-slate-200" />
                  <h3 className="mb-1 text-xl font-black text-slate-900">No matching properties</h3>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Try adjusting your filters or search terms</p>
                </motion.div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

const HotelCard = forwardRef(({ hotel, viewType, onClick }, ref) => {
  const isList = viewType === "list";

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      whileHover={{ y: -8 }}
      onClick={onClick}
      className={`group flex cursor-pointer overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white shadow-sm transition-all duration-500 hover:shadow-xl ${isList ? "flex-row" : "h-full flex-col"}`}
    >
      <div className={`relative overflow-hidden ${isList ? "w-1/3 min-w-[260px]" : "h-64"}`}>
        <img src={hotel.image} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" alt={hotel.title} />
        <div className="absolute left-6 top-6 flex flex-col gap-2">
          <span className="rounded-xl bg-white/95 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-blue-600 shadow-lg backdrop-blur-md">
            {hotel.tag}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-8">
        <div className="mb-4">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-blue-600">
            <Star size={12} className="fill-current" /> {hotel.rating || "New"} • {hotel.reviews} reviews
          </div>
          <h3 className="text-xl font-black leading-tight text-slate-900 transition-colors group-hover:text-blue-600">{hotel.title}</h3>
          <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-400">{hotel.location}</p>
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-slate-50 pt-6">
          <div>
            <span className="text-sm font-bold text-slate-300 line-through">₹{hotel.oldPrice.toLocaleString("en-IN")}</span>
            <p className="text-2xl font-black text-slate-900">
              ₹{hotel.price.toLocaleString("en-IN")}
              <span className="ml-1 text-xs font-bold text-slate-400">/night</span>
            </p>
          </div>
          <div className="rounded-2xl bg-slate-900 p-4 text-white transition-all group-hover:bg-blue-600">
            <ArrowUpRight size={20} />
          </div>
        </div>
      </div>
    </motion.div>
  );
});

function FilterSection({ title, children }) {
  return (
    <div className="mb-8 last:mb-0">
      <h4 className="mb-4 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
        {title} <ChevronDown size={14} />
      </h4>
      {children}
    </div>
  );
}

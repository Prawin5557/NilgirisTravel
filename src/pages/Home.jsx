import React, { useEffect, useMemo, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowRight, Calendar, ChevronRight, Headphones, MapPin, Search,
  ShieldCheck, Users, Zap, Gem, Compass, Mountain, Bus, Car, Hotel,
  Star, Heart, ArrowUpRight, CheckCircle2, Coffee,
  TrainFront, TreePine, Quote, ChevronDown, Sparkles, Map, Globe
} from "lucide-react";
import { toast } from "sonner";

// Components & Services
import PlaceCard from "../components/cards/PlaceCard";
import { getFeaturedProperties } from "../services/propertyService";
import { formatCurrency } from "../utils/invoice";

export default function Home() {
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  
  // High-end parallax effects
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 400], [1, 1.1]);
  const searchY = useTransform(scrollY, [0, 200], [0, -50]);

  // State Management
  const [featuredStays, setFeaturedStays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTab, setSearchTab] = useState("hotels");
  const [activeFaq, setActiveFaq] = useState(null);
  
  const [query, setQuery] = useState({
    location: "",
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    guests: 2,
    from: "",
    to: ""
  });

  // 1. DATA WIRING: Live Featured Sync
  useEffect(() => {
    let isMounted = true;
    const fetchInventory = async () => {
      try {
        const data = await getFeaturedProperties();
        if (isMounted) {
          setFeaturedStays(data || []);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) setLoading(false);
      }
    };
    fetchInventory();
    return () => { isMounted = false; };
  }, []);

  // 2. ENGINE WIRING: Redirect to Catalogs
  const executeSearch = () => {
    if (searchTab === "hotels") {
      if (!query.location) return toast.error("Select a destination");
      navigate("/hotels", { state: { location: query.location, guests: query.guests } });
    } else {
      if (!query.from || !query.to) return toast.error("Route details required");
      navigate(searchTab === "cab" ? "/cab" : "/bus", { state: { from: query.from, to: query.to } });
    }
  };

  return (
    <div className="bg-[#F8FAFC] selection:bg-blue-600 selection:text-white overflow-hidden">
      
      {/* --- 1. CINEMATIC HERO SECTION --- */}
      <section className="relative h-[95vh] min-h-[800px] flex items-center justify-center overflow-hidden bg-slate-950">
        <motion.div style={{ opacity: heroOpacity, scale: heroScale }} className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=2000" 
            className="h-full w-full object-cover brightness-[0.5] animate-ken-burns" 
            alt="Nilgiris Vista" 
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#F8FAFC]" />
        </motion.div>

        <div className="relative z-10 w-full max-w-7xl px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
            <div className="flex justify-center mb-8">
              <span className="flex items-center gap-2 px-5 py-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-[0.4em]">
                <Sparkles size={12} className="text-blue-400" /> The Premier Mountain Guide
              </span>
            </div>
            <h1 className="text-6xl md:text-9xl font-black text-white tracking-tighter leading-[0.85] mb-8">
              UNVEIL THE <br /> <span className="text-blue-500">BLUE MIST.</span>
            </h1>
            <p className="text-gray-300 text-lg md:text-2xl font-medium max-w-3xl mx-auto leading-relaxed mb-16 opacity-90">
              Verified colonial estates, luxury hill-transfers, and private mountain expeditions tailored for the elite explorer.
            </p>
          </motion.div>

          {/* --- THE MASTER SEARCH HUB --- */}
          <motion.div 
            style={{ y: searchY }}
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="max-w-6xl mx-auto"
          >
            <div className="bg-white rounded-[3rem] shadow-[0_32px_80px_rgba(0,0,0,0.15)] p-2 border border-white/50 backdrop-blur-2xl">
              <div className="flex gap-2 p-2 border-b border-slate-100 mb-2">
                <SearchTab active={searchTab === 'hotels'} icon={<Hotel size={18}/>} label="Luxury Stays" onClick={() => setSearchTab('hotels')} />
                <SearchTab active={searchTab === 'cab'} icon={<Car size={18}/>} label="Private Transit" onClick={() => setSearchTab('cab')} />
                <SearchTab active={searchTab === 'bus'} icon={<Bus size={18}/>} label="Mountain Express" onClick={() => setSearchTab('bus')} />
              </div>

              <div className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-4">
                  {searchTab === 'hotels' ? (
                    <>
                      <SearchField label="Destination" icon={<MapPin size={18}/>} value={query.location} onChange={v => setQuery({...query, location: v})} placeholder="Where to?" />
                      <SearchField label="Arrival" icon={<Calendar size={18}/>} type="date" value={query.date} onChange={v => setQuery({...query, date: v})} />
                      <SearchField label="Guests" icon={<Users size={18}/>} type="number" value={query.guests} onChange={v => setQuery({...query, guests: v})} />
                    </>
                  ) : (
                    <>
                      <SearchField label="Departure" icon={<MapPin size={18} className="text-blue-500"/>} value={query.from} onChange={v => setQuery({...query, from: v})} placeholder="Pickup" />
                      <SearchField label="Arrival" icon={<MapPin size={18} className="text-rose-500"/>} value={query.to} onChange={v => setQuery({...query, to: v})} placeholder="Drop" />
                      <SearchField label="Travel Date" icon={<Calendar size={18}/>} type="date" value={query.date} onChange={v => setQuery({...query, date: v})} />
                    </>
                  )}
                </div>
                <div className="md:col-span-3">
                  <button onClick={executeSearch} className="btn-premium w-full h-[72px] bg-blue-600 hover:bg-blue-700 text-white rounded-[2rem] flex items-center justify-center gap-3">
                    <Search size={22} /> <span className="uppercase text-xs tracking-widest">Explore Inventory</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* --- 2. GLOBAL SYSTEM METRICS --- */}
      <section className="max-w-7xl mx-auto px-6 py-32 border-b border-slate-100">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
          <StatItem val="5k+" label="Verified Travelers" icon={<Users size={32} className="text-blue-500" />} />
          <StatItem val="200+" label="Premium Estates" icon={<Hotel size={32} className="text-emerald-500" />} />
          <StatItem val="50+" label="Guided Adventures" icon={<Mountain size={32} className="text-orange-500" />} />
          <StatItem val="4.9" label="Avg User Rating" icon={<Star size={32} className="text-amber-500" fill="currentColor" />} />
        </div>
      </section>

      {/* --- 3. CURATED COLLECTIONS (THE BIG GRID) --- */}
      <section className="py-32 max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end gap-10 mb-20">
          <div className="max-w-xl">
             <span className="text-blue-600 font-black text-[10px] uppercase tracking-[0.4em] mb-4 block">Categories</span>
             <h2 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter leading-none mb-6">Choose your vibe.</h2>
             <p className="text-slate-500 text-lg font-medium">Bespoke living arrangements tailored for mountain purists.</p>
          </div>
          <button onClick={() => navigate('/hotels')} className="group flex items-center gap-2 text-blue-600 font-black text-xs uppercase tracking-widest border-b-2 border-blue-100 pb-2 hover:border-blue-600 transition-all">
             View Complete Catalog <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:h-[750px]">
          <CollectionCard span="md:col-span-2 md:row-span-2" img="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb" tag="Heritage" title="Colonial Tea Estates" desc="12 Historical bungalows" link="/hotels" />
          <CollectionCard span="md:col-span-2 md:row-span-1" img="https://images.unsplash.com/photo-1506461883276-594a12b11cf3" tag="Glamping" title="Wilderness Pods" desc="High-altitude luxury tents" link="/adventures" />
          <CollectionCard span="md:col-span-1 md:row-span-1" img="https://images.unsplash.com/photo-1590523741491-258a94e97e79" tag="Private" title="Coonoor Villas" desc="8 Secret getaways" link="/hotels" />
          <CollectionCard span="md:col-span-1 md:row-span-1" img="https://images.unsplash.com/photo-1504280390367-361c6d9f38f4" tag="Social" title="Backpacker Hubs" desc="Modern mountain hostels" link="/hotels" />
        </div>
      </section>

      {/* --- 4. THE NILGIRIS EXPERIENCE (EXTRA DETAIL) --- */}
      <section className="bg-slate-900 py-32 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-20">The Blue Mountain <span className="text-blue-500">Standard.</span></h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            <StandardItem icon={<TrainFront size={48} />} title="Heritage Rail Assist" desc="UNESCO train seat monitoring and private station transfers." />
            <StandardItem icon={<Globe size={48} />} title="Certified Local Guides" desc="Trips led by tribal naturalists who know every secret trail." />
            <StandardItem icon={<ShieldCheck size={48} />} title="3rd Party Verified" desc="Every stay and vehicle is manually checked for safety and luxury." />
          </div>
        </div>
      </section>

      {/* --- 5. LIVE INVENTORY (THE CARDS) --- */}
      <section className="py-32 max-w-7xl mx-auto px-6">
        <div className="mb-16 text-center md:text-left">
           <h2 className="text-5xl font-black text-slate-900 tracking-tighter leading-none mb-4">Featured Stays.</h2>
           <p className="text-slate-500 font-medium">Handpicked live inventory from our trusted partners.</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[1,2,3].map(i => <div key={i} className="h-[500px] bg-slate-100 rounded-[3rem] animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {featuredStays.map(item => <PlaceCard key={item.id} item={item} />)}
          </div>
        )}
      </section>

      {/* --- 6. THE WALL OF LOVE --- */}
      <section className="bg-white py-32 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
           <div className="grid lg:grid-cols-2 gap-20 items-center">
              <div>
                 <Quote size={80} className="text-blue-600 opacity-20 mb-8" />
                 <h2 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter mb-8 leading-[0.9]">Loved by <br /> <span className="text-blue-600">The Modern</span> Traveler.</h2>
                 <p className="text-slate-500 text-xl font-medium mb-12 leading-relaxed">Join 50k+ explorers who ditched generic apps for our specialized Nilgiris platform.</p>
                 <div className="flex items-center gap-6">
                    <div className="flex -space-x-4">
                       {[1,2,3,4].map(i => <img key={i} src={`https://i.pravatar.cc/150?img=${i+20}`} className="w-16 h-16 rounded-full border-4 border-white shadow-lg" alt="" />)}
                    </div>
                    <p className="text-sm font-black uppercase text-slate-400 tracking-widest">98% Satisfaction Rate</p>
                 </div>
              </div>
              <div className="space-y-6">
                 <ReviewCard name="Siddharth M." text="The SUV hills transfer was flawless. Our driver handled the 36 hair-pin bends like a champion. Highly recommend the elite transit." />
                 <ReviewCard name="Emily R." text="NT found us a tea bungalow that wasn't even listed on Airbnb. Truly a local secret. Booking process was effortless." />
              </div>
           </div>
        </div>
      </section>

      {/* --- 7. TRAVEL DESK (FAQ) --- */}
      <section className="py-32 max-w-4xl mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Travel Intelligence.</h2>
          <p className="text-slate-500 font-medium mt-2">Everything you need to know about the hills.</p>
        </div>
        <div className="space-y-4">
          <FaqItem active={activeFaq === 0} onClick={() => setActiveFaq(activeFaq === 0 ? null : 0)} q="What is the best season for Ooty?" a="Peak season is March to June. For mist and quiet, visit during the Monsoon (July-Sept). Winters are crisp, perfect for campfires." />
          <FaqItem active={activeFaq === 1} onClick={() => setActiveFaq(activeFaq === 1 ? null : 1)} q="Are the cab prices fixed?" a="Yes. Unlike local taxis, Nilgiris Travel offers all-inclusive pre-paid fares including tolls and driver allowances." />
        </div>
      </section>

      {/* --- 8. FINAL HIGH-IMPACT CTA --- */}
      <section className="max-w-7xl mx-auto px-6 pb-32">
        <div className="bg-slate-900 rounded-[4rem] p-12 md:p-32 text-center relative overflow-hidden shadow-2xl">
          <img src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=2000" className="absolute inset-0 w-full h-full object-cover opacity-20 grayscale" alt=""/>
          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="text-5xl md:text-8xl font-black text-white tracking-tighter mb-10 leading-none">The Hills are <br /> <span className="text-blue-500">Calling.</span></h2>
            <div className="flex flex-wrap justify-center gap-6">
               <button onClick={() => navigate('/hotels')} className="h-20 px-12 bg-blue-600 hover:bg-blue-500 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.3em] shadow-2xl transition-all active:scale-95 group">
                 Launch My Journey <ArrowRight size={20} className="ml-2 inline group-hover:translate-x-2 transition-transform" />
               </button>
               <button onClick={() => navigate('/register')} className="h-20 px-12 bg-white/5 backdrop-blur-xl border border-white/20 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.3em] hover:bg-white hover:text-slate-900 transition-all">
                 Business Inquiry
               </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

// --- MASTER UI ATOMS ---

function SearchTab({ active, icon, label, onClick }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-3 px-8 py-4 rounded-[1.5rem] transition-all duration-300 ${active ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}>
      {icon} <span className="text-xs font-black uppercase tracking-widest">{label}</span>
    </button>
  );
}

function SearchField({ label, icon, type = "text", value, onChange, placeholder }) {
  return (
    <div className="flex-1 px-6 py-3 border-r border-slate-50 last:border-none">
       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">{icon} {label}</p>
       <input 
        type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full bg-transparent outline-none font-black text-slate-900 text-base placeholder:text-slate-300"
       />
    </div>
  );
}

function StatItem({ val, label, icon }) {
  return (
    <div className="flex flex-col items-center md:items-start group">
       <div className="p-4 bg-white rounded-3xl shadow-sm border border-slate-100 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 mb-6">{icon}</div>
       <p className="text-4xl font-black text-slate-900 tracking-tighter">{val}</p>
       <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">{label}</p>
    </div>
  );
}

function StandardItem({ icon, title, desc }) {
  return (
    <div className="group text-center">
       <div className="text-blue-500 mb-8 transition-transform duration-700 group-hover:rotate-[360deg] inline-block">{icon}</div>
       <h3 className="text-2xl font-black text-white mb-4 tracking-tight">{title}</h3>
       <p className="text-slate-400 text-base leading-relaxed">{desc}</p>
    </div>
  );
}

function ReviewCard({ name, text }) {
  return (
    <div className="bg-slate-50 p-10 rounded-[2.5rem] border border-slate-200 hover:border-blue-400 transition-all hover:bg-white hover:shadow-xl group">
       <div className="flex gap-1 text-amber-500 mb-6">
          {[1,2,3,4,5].map(i => <Star key={i} size={16} fill="currentColor" />)}
       </div>
       <p className="text-slate-700 text-lg font-medium leading-relaxed mb-8 italic">"{text}"</p>
       <div className="flex items-center gap-3">
          <div className="w-1 h-8 bg-blue-600 rounded-full" />
          <p className="text-xs font-black uppercase text-slate-400 tracking-widest">{name}</p>
       </div>
    </div>
  );
}

function CollectionCard({ img, title, desc, tag, span, link }) {
  const navigate = useNavigate();
  return (
    <div onClick={() => navigate(link)} className={`group relative overflow-hidden rounded-[3rem] cursor-pointer shadow-xl ${span}`}>
      <img src={`${img}?q=80&w=1200`} className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt=""/>
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent opacity-90" />
      <div className="absolute top-10 left-10"><span className="bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-xl shadow-2xl">{tag}</span></div>
      <div className="absolute bottom-12 left-12 text-white">
        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-blue-400 mb-3">{desc}</p>
        <h3 className="text-4xl font-black tracking-tighter leading-none group-hover:translate-x-2 transition-transform duration-500">{title}</h3>
      </div>
    </div>
  );
}

function FaqItem({ q, a, active, onClick }) {
  return (
    <div className={`bg-white border-2 rounded-[2.5rem] overflow-hidden transition-all duration-500 ${active ? 'border-blue-600 shadow-2xl' : 'border-slate-100 hover:border-slate-200'}`}>
       <button onClick={onClick} className="w-full flex items-center justify-between p-10 text-left">
          <span className="text-xl font-black text-slate-900 tracking-tight">{q}</span>
          <div className={`p-2 rounded-full transition-all ${active ? 'bg-blue-600 text-white rotate-180' : 'bg-slate-100 text-slate-400'}`}><ChevronDown size={20} /></div>
       </button>
       <AnimatePresence>
          {active && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="px-10 pb-10">
               <p className="text-slate-500 text-lg leading-relaxed border-t border-slate-50 pt-8">{a}</p>
            </motion.div>
          )}
       </AnimatePresence>
    </div>
  );
}
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  MapPin,
  Share2,
  Heart,
  CheckCircle2,
  Users,
  BedDouble,
  Maximize,
  Coffee,
  ShieldCheck,
  ChevronRight,
  ArrowLeft,
  Info,
  Camera,
  Wifi,
  Wind
} from "lucide-react";
import { toast } from "sonner";
import BookingPanel from "../components/ui/BookingPanel";
import Amenities from "../components/ui/Amenities";
import { getPropertyById } from "../services/propertyService";

export default function Details() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [isLiked, setIsLiked] = useState(false);
  const [property, setProperty] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 1. DATA WIRING: Load Property Details
  useEffect(() => {
    let isMounted = true;
    const loadProperty = async () => {
      try {
        const response = await getPropertyById(id);
        if (isMounted) {
          setProperty(response);
          // Auto-select the first available room
          if (response.rooms?.length > 0) {
            setSelectedRoom(response.rooms[0]);
          }
        }
      } catch (loadError) {
        if (isMounted) setError("Property details could not be loaded.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadProperty();
    return () => { isMounted = false; };
  }, [id]);

  // 2. UTILITY WIRING: Share Logic
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard!", {
      description: "You can now share this stay with others."
    });
  };

  if (loading) return <DetailsLoader />;

  if (error || !property) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Info size={40} />
          </div>
          <h1 className="text-2xl font-black text-slate-900 mb-2">Property Unavailable</h1>
          <p className="text-slate-500 mb-8">{error || "This hotel is currently not accepting bookings."}</p>
          <button onClick={() => navigate("/hotels")} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black">
            Back to Hotels
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 selection:bg-blue-100">
      {/* --- TOP NAVIGATION BAR --- */}
      <div className="sticky top-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <button onClick={() => navigate(-1)} className="group flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> 
            <span className="hidden sm:inline">Back to Search</span>
          </button>
          
          <div className="flex gap-2">
            <button onClick={handleShare} className="p-3 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
              <Share2 size={20} />
            </button>
            <button onClick={() => setIsLiked(!isLiked)} className={`p-3 rounded-xl transition-all ${isLiked ? "bg-rose-50 text-rose-500" : "text-slate-600 hover:bg-slate-100"}`}>
              <Heart size={20} fill={isLiked ? "currentColor" : "none"} />
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* --- IMAGE GALLERY --- */}
        <div className="mb-12 grid h-[300px] md:h-[550px] grid-cols-4 grid-rows-2 gap-3 md:gap-4">
          <div className="relative col-span-4 md:col-span-2 row-span-2 overflow-hidden rounded-[2rem] md:rounded-[2.5rem] group">
            <img src={property.imageUrl} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" alt={property.name} />
            <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 shadow-sm">
               Featured View
            </div>
          </div>
          <div className="hidden md:block col-span-1 row-span-1 overflow-hidden rounded-[2rem]">
            <img src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1000" className="h-full w-full object-cover" alt="Interior" />
          </div>
          <div className="hidden md:block col-span-1 row-span-1 overflow-hidden rounded-[2rem]">
            <img src="https://images.unsplash.com/photo-1590490359683-658d3d23f972?q=80&w=1000" className="h-full w-full object-cover" alt="Amenities" />
          </div>
          <div className="hidden md:block relative col-span-2 row-span-1 overflow-hidden rounded-[2rem] group">
            <img src="https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=1000" className="h-full w-full object-cover" alt="Bedroom" />
            <button className="absolute bottom-6 right-6 bg-white px-6 py-3 rounded-2xl text-xs font-black text-slate-900 shadow-xl flex items-center gap-2 hover:bg-slate-50 transition-colors">
               <Camera size={16} /> View all photos
            </button>
          </div>
        </div>

        <div className="grid gap-12 lg:grid-cols-12">
          {/* --- LEFT CONTENT --- */}
          <div className="lg:col-span-8 space-y-12">
            <section>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="mb-4 flex flex-wrap gap-2">
                    <span className="bg-blue-600 text-white px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest italic">{property.type}</span>
                    <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-1 border border-emerald-100">
                      <ShieldCheck size={12} /> Verified Stay
                    </span>
                  </div>
                  <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-none mb-4">{property.name}</h1>
                  <p className="flex items-center gap-2 font-bold text-slate-500">
                    <MapPin size={18} className="text-blue-600" /> {property.location}, Nilgiris • <button className="text-blue-600 hover:underline">View map</button>
                  </p>
                </div>
                <div className="bg-white border border-slate-100 p-5 rounded-[2rem] shadow-sm text-center min-w-[120px]">
                   <p className="text-2xl font-black text-slate-900 flex items-center justify-center gap-1">
                     {property.rating} <Star size={20} className="fill-blue-600 text-blue-600" />
                   </p>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{property.reviewCount} Reviews</p>
                </div>
              </div>

              <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4 py-8 border-y border-slate-100">
                 <StatItem icon={<Users />} label="Max Guests" val={selectedRoom?.capacity || "2 Guests"} />
                 <StatItem icon={<BedDouble />} label="Room Type" val={selectedRoom?.name || "Standard"} />
                 <StatItem icon={<Wifi />} label="Internet" val="High Speed" />
                 <StatItem icon={<Coffee />} label="Breakfast" val={property.amenities?.includes("Breakfast") ? "Included" : "Available"} />
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-black text-slate-900 mb-6">About this property</h2>
              <p className="text-lg text-slate-600 leading-relaxed mb-6">{property.description}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="flex items-start gap-3 p-4 rounded-2xl bg-blue-50/50 border border-blue-100">
                    <CheckCircle2 className="text-blue-600 shrink-0" size={20} />
                    <p className="text-sm font-bold text-slate-700">Perfect for families and small groups visiting Ooty.</p>
                 </div>
                 <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                    <CheckCircle2 className="text-emerald-600 shrink-0" size={20} />
                    <p className="text-sm font-bold text-slate-700">Highly rated for cleanliness and mountain views.</p>
                 </div>
              </div>
            </section>

            <section className="bg-white border border-slate-100 p-8 md:p-10 rounded-[2.5rem] shadow-sm">
              <h2 className="text-2xl font-black text-slate-900 mb-8">Property Amenities</h2>
              <Amenities customAmenities={property.amenities} />
            </section>
          </div>

          {/* --- RIGHT SIDEBAR: BOOKING PANEL (STICKY) --- */}
          <div className="lg:col-span-4 relative">
            <div className="sticky top-28">
              <BookingPanel 
                property={property} 
                selectedRoom={selectedRoom} 
                setSelectedRoom={setSelectedRoom}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// --- SUB-COMPONENTS ---

const StatItem = ({ icon, label, val }) => (
  <div className="flex items-center gap-3">
    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-blue-600 shrink-0">
      {React.cloneElement(icon, { size: 18 })}
    </div>
    <div>
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 leading-none mb-1">{label}</p>
      <p className="text-sm font-bold text-slate-900">{val}</p>
    </div>
  </div>
);

const DetailsLoader = () => (
  <div className="min-h-screen bg-[#F8FAFC] p-6 pt-24">
    <div className="max-w-7xl mx-auto space-y-8 animate-pulse">
      <div className="h-10 w-48 bg-slate-200 rounded-xl" />
      <div className="h-[500px] bg-slate-200 rounded-[2.5rem]" />
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 h-96 bg-slate-200 rounded-[2.5rem]" />
        <div className="h-96 bg-slate-200 rounded-[2.5rem]" />
      </div>
    </div>
  </div>
);
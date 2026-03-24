import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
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
} from "lucide-react";
import BookingPanel from "../components/ui/BookingPanel";
import Amenities from "../components/ui/Amenities";
import { getPropertyById } from "../services/propertyService";

export default function Details() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(false);
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadProperty = async () => {
      try {
        const response = await getPropertyById(id);
        if (isMounted) {
          setProperty(response);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.response?.data?.error || "Property details could not be loaded.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProperty();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const primaryRoom = useMemo(() => {
    if (!property?.rooms?.length) return null;
    return [...property.rooms].sort((a, b) => a.price - b.price)[0];
  }, [property]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5 } },
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] px-6 py-20">
        <div className="mx-auto max-w-7xl space-y-8 animate-pulse">
          <div className="h-14 w-64 rounded-2xl bg-white" />
          <div className="h-[550px] rounded-[2.5rem] bg-white" />
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <div className="h-56 rounded-[2.5rem] bg-white" />
              <div className="h-72 rounded-[2.5rem] bg-white" />
            </div>
            <div className="h-96 rounded-[2.5rem] bg-white lg:col-span-4" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] px-6 py-20">
        <div className="mx-auto max-w-4xl rounded-[2.5rem] border border-rose-100 bg-white p-12 text-center">
          <h1 className="mb-2 text-3xl font-black text-slate-900">Property unavailable</h1>
          <p className="text-slate-500">{error || "This property could not be found."}</p>
          <button onClick={() => navigate("/hotels")} className="mt-8 rounded-2xl bg-slate-900 px-8 py-4 font-black text-white transition-all hover:bg-blue-600">
            Browse Stays
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 selection:bg-blue-100">
      <div className="sticky top-0 z-40 border-b border-slate-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <button onClick={() => navigate(-1)} className="group flex items-center gap-2 text-sm font-bold text-slate-500 transition-colors hover:text-blue-600">
            <ArrowLeft size={18} className="transition-transform group-hover:-translate-x-1" /> Back to Search
          </button>
          <div className="flex gap-4">
            <button className="rounded-full p-2 text-slate-600 transition-colors hover:bg-slate-100">
              <Share2 size={20} />
            </button>
            <button onClick={() => setIsLiked(!isLiked)} className={`rounded-full p-2 transition-all ${isLiked ? "scale-110 bg-rose-50 text-rose-500" : "text-slate-600 hover:bg-slate-100"}`}>
              <Heart size={20} fill={isLiked ? "currentColor" : "none"} />
            </button>
          </div>
        </div>
      </div>

      <motion.main variants={containerVariants} initial="hidden" animate="visible" className="mx-auto max-w-7xl px-6 py-8">
        <motion.div variants={itemVariants} className="mb-12 grid h-[550px] grid-cols-4 grid-rows-2 gap-4">
          <div className="group relative col-span-2 row-span-2 overflow-hidden rounded-[2.5rem]">
            <img src={property.imageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945"} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" alt={property.name} />
            <div className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/0" />
          </div>

          <div className="group row-span-1 overflow-hidden rounded-[2rem]">
            <img src={primaryRoom?.imageUrl || property.imageUrl || "https://images.unsplash.com/photo-1505691938895-1758d7feb511"} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Room" />
          </div>

          <div className="group row-span-1 overflow-hidden rounded-[2rem]">
            <img src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Lounge" />
          </div>

          <div className="group relative col-span-2 row-span-1 overflow-hidden rounded-[2rem]">
            <img src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Exterior" />
            <button className="absolute bottom-6 right-6 rounded-2xl bg-white/90 px-6 py-3 text-sm font-black text-slate-900 shadow-xl backdrop-blur-md transition-all hover:bg-white">
              View Property Gallery
            </button>
          </div>
        </motion.div>

        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-8">
            <motion.div variants={itemVariants}>
              <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <span className="rounded-lg bg-blue-100 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-blue-600">
                      {property.type || "Luxury Collection"}
                    </span>
                    <span className="flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-600">
                      <ShieldCheck size={12} /> Verified Property
                    </span>
                  </div>
                  <h1 className="mb-2 text-4xl font-black uppercase tracking-tight text-slate-900 md:text-5xl">
                    {property.name}
                  </h1>
                  <p className="flex items-center gap-2 font-bold text-slate-500">
                    <MapPin size={18} className="text-blue-600" /> {property.location}, Nilgiris • <span className="cursor-pointer text-blue-600 hover:underline">Show on map</span>
                  </p>
                </div>

                <div className="flex flex-col items-center rounded-3xl border border-slate-100 bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-1 text-2xl font-black text-slate-900">
                    {property.rating || "New"} <Star size={20} className="fill-blue-600 text-blue-600" />
                  </div>
                  <span className="mt-1 text-[10px] font-black uppercase tracking-widest text-slate-400">{property.reviewCount || 0} Reviews</span>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap gap-8 border-y border-slate-100 py-8">
                <StatItem icon={<Users />} label="Guests" val={primaryRoom?.capacity || "02"} />
                <StatItem icon={<BedDouble />} label="Rooms" val={property.rooms?.length || "01"} />
                <StatItem icon={<Maximize />} label="Status" val={property.status || "Active"} />
                <StatItem icon={<Coffee />} label="Breakfast" val={property.amenities?.includes("Breakfast") ? "Included" : "Optional"} />
              </div>
            </motion.div>

            <motion.div variants={itemVariants}>
              <h2 className="mb-6 text-2xl font-black text-slate-900">About this space</h2>
              <div className="prose prose-slate max-w-none">
                <p className="text-lg leading-relaxed text-slate-600">
                  {property.description}
                </p>
              </div>
              <button className="group mt-4 flex items-center gap-1 text-sm font-black uppercase tracking-widest text-blue-600">
                Read More <ChevronRight size={16} className="transition-transform group-hover:translate-x-1" />
              </button>
            </motion.div>

            <motion.div variants={itemVariants} className="rounded-[2.5rem] border border-slate-50 bg-white p-10 shadow-sm">
              <h2 className="mb-8 text-2xl font-black text-slate-900">Premium Amenities</h2>
              <Amenities customAmenities={property.amenities} />
              <button className="mt-10 w-full rounded-2xl border-2 border-slate-100 py-4 font-black text-slate-900 transition-colors hover:bg-slate-50">
                Show All Amenities
              </button>
            </motion.div>

            {property.reviews?.length > 0 && (
              <motion.div variants={itemVariants} className="rounded-[2.5rem] border border-slate-50 bg-white p-10 shadow-sm">
                <h2 className="mb-8 text-2xl font-black text-slate-900">Guest Reviews</h2>
                <div className="space-y-6">
                  {property.reviews.slice(0, 3).map((review) => (
                    <div key={review.id} className="border-b border-slate-100 pb-6 last:border-none last:pb-0">
                      <div className="mb-2 flex items-center justify-between">
                        <h3 className="font-black text-slate-900">{review.userName}</h3>
                        <span className="text-sm font-bold text-blue-600">{review.rating}/5</span>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-600">{review.comment}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          <div className="relative lg:col-span-4">
            <div className="sticky top-28">
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="overflow-hidden rounded-[2.5rem] border border-white bg-white shadow-2xl shadow-blue-900/10">
                <div className="p-8">
                  {primaryRoom ? (
                    <BookingPanel
                      price={primaryRoom.price}
                      title={property.name}
                      propertyId={property.id}
                      roomId={primaryRoom.id}
                    />
                  ) : (
                    <div className="rounded-2xl border border-amber-100 bg-amber-50 p-6">
                      <div className="mb-3 flex items-center gap-2 text-amber-700">
                        <Info size={18} />
                        <span className="text-sm font-black">Room inventory unavailable</span>
                      </div>
                      <p className="text-sm font-medium text-amber-800/80">
                        This property is live, but booking is unavailable until rooms are added in the backend.
                      </p>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-center gap-4 bg-slate-50 p-6 text-slate-400">
                  <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest"><ShieldCheck size={14} /> Secure Payment</div>
                  <div className="h-4 w-px bg-slate-200" />
                  <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest"><CheckCircle2 size={14} /> Instant Confirmation</div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.main>
    </div>
  );
}

const StatItem = ({ icon, label, val }) => (
  <div className="flex items-center gap-4">
    <div className="rounded-2xl bg-blue-50 p-3 text-blue-600">
      {React.cloneElement(icon, { size: 20 })}
    </div>
    <div>
      <p className="mb-1 text-[10px] font-black uppercase leading-none tracking-widest text-slate-400">{label}</p>
      <p className="text-sm font-black text-slate-900">{val}</p>
    </div>
  </div>
);

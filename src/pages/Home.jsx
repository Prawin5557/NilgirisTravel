import React, { useEffect, useMemo, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  Headphones,
  MapPin,
  Search,
  ShieldCheck,
  Users,
  Zap,
  Gem,
  Compass,
  Mountain,
} from "lucide-react";
import PlaceCard from "../components/cards/PlaceCard";
import { getFeaturedProperties } from "../services/propertyService";

const offers = [
  { id: 1, title: "NILGIRIS40", desc: "Flat 40% OFF on Ooty stays", color: "from-rose-500 to-pink-600", image: "https://images.unsplash.com/photo-1501117716987-c8e1ecb210f8" },
  { id: 2, title: "SUMMER24", desc: "Packages curated for peak season escapes", color: "from-blue-600 to-indigo-700", image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470" },
  { id: 3, title: "TREK50", desc: "Adventure add-ons and scenic experiences", color: "from-emerald-500 to-teal-600", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee" },
];

const trendingDestinations = [
  { id: 1, name: "Ooty Lake", location: "Ooty", rating: 4.8, price: 2500, description: "Serene lake surrounded by mountains, perfect for boating and picnics", image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4" },
  { id: 2, name: "Coonoor Tea Gardens", location: "Coonoor", rating: 4.7, price: 3200, description: "Rolling tea plantations offering breathtaking views and fresh air", image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4" },
  { id: 3, name: "Doddabetta Peak", location: "Ooty", rating: 4.9, price: 1800, description: "Highest peak in the Nilgiris with panoramic mountain views", image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4" },
  { id: 4, name: "Wellington Cantonment", location: "Wellington", rating: 4.6, price: 2800, description: "Historic British-era cantonment with colonial architecture", image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4" },
  { id: 5, name: "Glenmorgan Estate", location: "Coonoor", rating: 4.8, price: 3500, description: "Luxury estate with organic tea gardens and heritage bungalows", image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4" },
];

const CollectionCard = ({ img, title, span }) => (
  <div className={`group relative cursor-pointer overflow-hidden rounded-3xl ${span}`}>
    <img src={img} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" alt={title} />
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
    <div className="absolute bottom-6 left-6 text-left">
      <h3 className="text-xl font-bold text-white">{title}</h3>
      <p className="flex items-center gap-1 text-sm text-white/70">
        Explore Now <ChevronRight size={14} />
      </p>
    </div>
  </div>
);

const TrustItem = ({ icon, title, desc }) => (
  <div className="flex flex-col items-center text-center md:items-start md:text-left">
    <div className="mb-6">{icon}</div>
    <h3 className="mb-2 text-xl font-bold text-gray-900">{title}</h3>
    <p className="leading-relaxed text-gray-500">{desc}</p>
  </div>
);

const mapPropertyToCard = (property) => ({
  id: property.id,
  title: property.name,
  location: property.location,
  price: property.priceFrom || 0,
  rating: property.rating || 4.5,
  image: property.imageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945",
  reviews: property.reviewCount || 0,
  type: property.type,
});

export default function Home() {
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);
  const [featuredStays, setFeaturedStays] = useState([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [featuredError, setFeaturedError] = useState("");
  const [searchTab, setSearchTab] = useState("hotels");
  const [searchQuery, setSearchQuery] = useState({
    location: "",
    date: "",
    guests: "1",
    cabFrom: "",
    cabTo: "",
    cabDate: "",
    cabPassengers: "1",
    busFrom: "",
    busTo: "",
    busDate: "",
    busSeats: "1",
  });

  const recommendedStays = useMemo(() => {
    if (!featuredStays.length) return [];

    const locationFilter = (searchQuery.location || "").trim().toLowerCase();

    return featuredStays
      .map((item) => ({ ...item, score: (item.rating || 0) * 2 + (item.reviews || 0) / 20 }))
      .filter((item) => locationFilter === "" || item.location.toLowerCase().includes(locationFilter))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [featuredStays, searchQuery.location]);

  const handleDemoGuest = (role) => {
    navigate(`/login?demo=${role}`);
  };

  useEffect(() => {
    let isMounted = true;

    const loadFeatured = async () => {
      try {
        const response = await getFeaturedProperties();
        if (isMounted) {
          setFeaturedStays(response.map(mapPropertyToCard));
        }
      } catch (error) {
        if (isMounted) {
          setFeaturedError(error.response?.data?.error || "Featured stays are unavailable right now.");
        }
      } finally {
        if (isMounted) {
          setFeaturedLoading(false);
        }
      }
    };

    loadFeatured();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSearch = () => {
    if (searchTab === "hotels") {
      navigate("/hotels", { state: { location: searchQuery.location, date: searchQuery.date, guests: searchQuery.guests } });
    } else if (searchTab === "cab") {
      navigate("/cab", {
        state: {
          from: searchQuery.cabFrom,
          to: searchQuery.cabTo,
          date: searchQuery.cabDate,
          passengers: searchQuery.cabPassengers,
        },
      });
    } else if (searchTab === "bus") {
      navigate("/bus", {
        state: {
          from: searchQuery.busFrom,
          to: searchQuery.busTo,
          date: searchQuery.busDate,
          seats: searchQuery.busSeats,
        },
      });
    }
  };

  return (
    <div className="overflow-x-hidden bg-[#f8fafc]">
      <section className="relative flex h-[92vh] items-center justify-center overflow-hidden">
        <motion.div style={{ y: y1 }} className="absolute inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1501785888041-af3ef285b470" className="h-full w-full scale-110 object-cover" alt="Hero" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-transparent" />
        </motion.div>

        <div className="relative z-10 w-full px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="mb-6 inline-block rounded-full border border-white/20 bg-blue-600/30 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-white backdrop-blur-md">
              The Ultimate Nilgiris Guide
            </span>
            <h1 className="mb-6 text-5xl font-black leading-tight tracking-tight text-white md:text-7xl">
              Elevate Your <span className="text-blue-400">Mountain</span> Escape
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg font-medium text-gray-200 md:text-xl">
              Curated luxury stays and bespoke adventures across the Blue Mountains.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }} className="mx-auto max-w-6xl px-4">
            {/* START OF PREMIUM REPLACEMENT SECTION */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {[
                { icon: <Gem className="text-amber-400" />, title: "Estate Stays", desc: "Private heritage bungalows", link: "/hotels" },
                { icon: <Compass className="text-blue-400" />, title: "Curated Tours", desc: "AI-powered mountain paths", link: "/hotels" },
                { icon: <Mountain className="text-emerald-400" />, title: "Elite Transit", desc: "Luxury SUV hill climbs", link: "/cab" }
              ].map((item, i) => (
                <div 
                  key={i} 
                  onClick={() => navigate(item.link)}
                  className="group cursor-pointer rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-xl transition-all hover:bg-white/20 hover:shadow-2xl hover:-translate-y-1 text-left"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <h3 className="text-xl font-black text-white">{item.title}</h3>
                  <p className="text-sm font-medium text-white/60">{item.desc}</p>
                  <div className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-tighter text-white/80 transition-all group-hover:gap-4">
                    Explore Luxury <ChevronRight size={14} />
                  </div>
                </div>
              ))}
            </div>
            {/* END OF PREMIUM REPLACEMENT SECTION */}
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-center">
            <div className="text-4xl font-black text-[#0EA5E9] mb-2">5,000+</div>
            <p className="text-sm font-bold text-slate-600 uppercase tracking-widest">Happy Travelers</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-center">
            <div className="text-4xl font-black text-[#6366F1] mb-2">200+</div>
            <p className="text-sm font-bold text-slate-600 uppercase tracking-widest">Properties</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="text-center">
            <div className="text-4xl font-black text-[#F59E0B] mb-2">50+</div>
            <p className="text-sm font-bold text-slate-600 uppercase tracking-widest">Destinations</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="text-center">
            <div className="text-4xl font-black text-[#0EA5E9] mb-2">4.8</div>
            <p className="text-sm font-bold text-slate-600 uppercase tracking-widest">Avg Rating</p>
          </motion.div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-slate-50 to-blue-50/30 py-16">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-black text-slate-800 md:text-4xl">Trending Destinations</h2>
            <p className="text-lg text-slate-600">Discover the most popular spots in the Nilgiris</p>
          </motion.div>

          <div className="relative overflow-hidden">
            <motion.div
              animate={{ x: [0, -100 * trendingDestinations.length] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="flex gap-6"
            >
              {[...trendingDestinations, ...trendingDestinations].map((place, index) => (
                <motion.div
                  key={`${place.id}-${index}`}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="w-80 flex-shrink-0 cursor-pointer overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-slate-200/50"
                >
                  <div className="relative h-48">
                    <img src={place.image} alt={place.name} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <h3 className="text-xl font-black text-white">{place.name}</h3>
                      <p className="text-sm text-white/90">{place.location}</p>
                    </div>
                    <div className="absolute top-4 right-4 rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                      ⭐ {place.rating}
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="mb-3 text-sm text-slate-600 line-clamp-2">{place.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="text-lg font-black text-slate-800">₹{place.price}/night</div>
                      <button className="rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#6366F1] px-4 py-2 text-sm font-bold text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                        View Details
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-32 max-w-7xl px-6">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-black tracking-tight text-gray-900">Unbeatable Deals</h2>
            <p className="mt-2 text-gray-500">Exclusive discounts for premium travelers</p>
          </div>
          <button className="hidden items-center gap-2 font-bold text-blue-600 transition-all hover:gap-3 md:flex">
            View All <ChevronRight size={20} />
          </button>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {offers.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              className="group relative h-48 cursor-pointer overflow-hidden rounded-3xl shadow-xl"
            >
              <img src={item.image} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" alt={item.title} />
              <div className={`absolute inset-0 bg-gradient-to-r ${item.color} opacity-80 mix-blend-multiply`} />
              <div className="absolute inset-0 flex flex-col justify-end p-6 text-white">
                <span className="mb-2 w-fit rounded-lg bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-md">LIMITED OFFER</span>
                <h3 className="text-2xl font-black">{item.title}</h3>
                <p className="text-sm font-medium text-white/80">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-12">
          <h2 className="text-3xl font-black text-gray-900">Featured Stays</h2>
          <p className="mt-2 text-gray-500">Handpicked live inventory from the platform</p>
        </div>

        {featuredLoading ? (
          <div className="grid gap-10 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-[420px] animate-pulse rounded-[2.5rem] bg-white" />
            ))}
          </div>
        ) : featuredError ? (
          <div className="rounded-[2.5rem] border border-rose-100 bg-white p-10 text-center">
            <h3 className="mb-2 text-xl font-black text-slate-900">Featured stays unavailable</h3>
            <p className="text-slate-500">{featuredError}</p>
          </div>
        ) : featuredStays.length > 0 ? (
          <div className="grid gap-10 md:grid-cols-3">
            {featuredStays.map((item) => (
              <motion.div key={item.id} whileHover={{ y: -10 }} transition={{ type: "spring", stiffness: 300 }}>
                <PlaceCard item={item} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="rounded-[2.5rem] border border-slate-100 bg-white p-10 text-center">
            <h3 className="mb-2 text-xl font-black text-slate-900">No featured stays yet</h3>
            <p className="text-slate-500">Featured properties will appear here when inventory is published.</p>
          </div>
        )}
      </section>

      <section className="bg-gradient-to-br from-blue-50/50 via-indigo-50/30 to-purple-50/50 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12 text-center">
            <div className="mb-4 flex items-center justify-center gap-2">
              <div className="rounded-full bg-gradient-to-r from-[#6366F1] to-[#0EA5E9] p-2">
                <Zap size={20} className="text-white" />
              </div>
              <span className="text-sm font-black uppercase tracking-widest text-slate-600">AI-Powered</span>
            </div>
            <h2 className="mb-4 text-3xl font-black text-slate-800 md:text-4xl">Smart Travel Picks</h2>
            <p className="text-lg text-slate-600">Personalized recommendations based on your preferences, ratings, and trending destinations</p>
          </motion.div>

          {recommendedStays.length > 0 ? (
            <div className="grid gap-8 md:grid-cols-4">
              {recommendedStays.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  whileHover={{ y: -12, scale: 1.02 }}
                  className="group relative overflow-hidden rounded-3xl bg-white p-6 shadow-lg ring-1 ring-slate-200/50 transition-all duration-300 hover:shadow-2xl hover:ring-slate-300/50"
                >
                  <div className="absolute -top-1 -right-1 z-10 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F59E0B]/80 px-3 py-1 text-xs font-black text-white shadow-lg">
                    ⭐ TOP PICK
                  </div>
                  <PlaceCard item={item} />
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1 text-slate-500">
                      <Users size={14} />
                      <span>Based on 500+ reviews</span>
                    </div>
                    <div className="flex items-center gap-1 text-green-600 font-bold">
                      <ShieldCheck size={14} />
                      <span>Verified</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="rounded-3xl border border-slate-200/50 bg-white/80 p-16 text-center backdrop-blur-sm">
              <div className="mb-6">
                <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-gradient-to-r from-[#6366F1] to-[#0EA5E9] p-4">
                  <Search className="h-full w-full text-white" />
                </div>
                <h3 className="text-2xl font-black text-slate-800">No recommendations yet</h3>
                <p className="mt-2 text-slate-600">Start exploring destinations to unlock personalized AI recommendations tailored just for you.</p>
              </div>
              <button className="rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#6366F1] px-8 py-3 font-bold text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                Start Exploring
              </button>
            </motion.div>
          )}
        </div>
      </section>

      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="mb-10 text-center text-3xl font-black text-gray-900">Curated Collections</h2>
          <div className="grid h-[600px] grid-cols-1 gap-4 md:grid-cols-4">
            <CollectionCard img={featuredStays[0]?.image || offers[0].image} title="Tea Estate Stays" span="md:col-span-2 md:row-span-2" />
            <CollectionCard img={featuredStays[1]?.image || offers[1].image} title="Honeymoon Villas" span="md:col-span-2 md:row-span-1" />
            <CollectionCard img={featuredStays[2]?.image || offers[2].image} title="Pet Friendly" span="md:col-span-1 md:row-span-1" />
            <CollectionCard img={offers[0].image} title="Budget Friendly" span="md:col-span-1 md:row-span-1" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid gap-12 md:grid-cols-3">
          <TrustItem icon={<ShieldCheck className="text-blue-600" size={32} />} title="Secure Booking" desc="Every transaction is encrypted and secured end to end." />
          <TrustItem icon={<Zap className="text-blue-600" size={32} />} title="Instant Confirmation" desc="Get your booking voucher as soon as your reservation is placed." />
          <TrustItem icon={<Headphones className="text-blue-600" size={32} />} title="24/7 Concierge" desc="Local travel experts are always here to help you." />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="relative overflow-hidden rounded-[40px] bg-slate-900 px-8 py-20 text-center">
          <div className="absolute right-0 top-0 -mr-32 -mt-32 h-64 w-64 rounded-full bg-blue-600/20 blur-3xl" />
          <div className="absolute bottom-0 left-0 -mb-32 -ml-32 h-64 w-64 rounded-full bg-indigo-600/20 blur-3xl" />
          <div className="relative z-10">
            <h2 className="mb-6 text-4xl font-black text-white md:text-5xl">Ready for the Blue Mountains?</h2>
            <p className="mx-auto mb-10 max-w-xl text-gray-400">Join thousands of travelers exploring the Nilgiris with us every season.</p>
            <button onClick={() => navigate("/hotels")} className="group mx-auto flex items-center gap-3 rounded-2xl bg-white px-10 py-4 text-lg font-bold text-slate-900 transition-all duration-300 hover:bg-blue-600 hover:text-white">
              Start Planning <ArrowRight className="transition-transform group-hover:translate-x-2" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
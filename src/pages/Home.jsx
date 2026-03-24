import React, { useEffect, useState } from "react";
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
} from "lucide-react";
import PlaceCard from "../components/cards/PlaceCard";
import { getFeaturedProperties } from "../services/propertyService";

const offers = [
  { id: 1, title: "NILGIRIS40", desc: "Flat 40% OFF on Ooty stays", color: "from-rose-500 to-pink-600", image: "https://images.unsplash.com/photo-1501117716987-c8e1ecb210f8" },
  { id: 2, title: "SUMMER24", desc: "Packages curated for peak season escapes", color: "from-blue-600 to-indigo-700", image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470" },
  { id: 3, title: "TREK50", desc: "Adventure add-ons and scenic experiences", color: "from-emerald-500 to-teal-600", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee" },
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
  const [searchQuery, setSearchQuery] = useState({
    location: "",
    date: "",
    guests: "1",
  });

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
    navigate("/hotels", { state: searchQuery });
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

          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }} className="mx-auto max-w-5xl px-4">
            <div className="glass-card flex flex-col items-center gap-2 rounded-3xl border border-white/20 p-2 md:flex-row md:p-4">
              <div className="group flex w-full flex-1 items-center gap-4 rounded-2xl p-3 transition-colors hover:bg-slate-50">
                <div className="rounded-xl bg-blue-50 p-3 transition-colors group-hover:bg-blue-100">
                  <MapPin className="text-blue-600" size={20} />
                </div>
                <div className="flex-1 text-left">
                  <p className="mb-1 text-[10px] font-black uppercase leading-none tracking-widest text-gray-400">Location</p>
                  <input
                    type="text"
                    placeholder="Where are you going?"
                    className="w-full bg-transparent font-extrabold text-gray-800 outline-none placeholder:text-gray-400"
                    value={searchQuery.location}
                    onChange={(event) => setSearchQuery((current) => ({ ...current, location: event.target.value }))}
                  />
                </div>
              </div>

              <div className="hidden h-10 w-px bg-gray-100 md:block" />

              <div className="group flex w-full flex-1 items-center gap-4 rounded-2xl p-3 transition-colors hover:bg-slate-50">
                <div className="rounded-xl bg-blue-50 p-3 transition-colors group-hover:bg-blue-100">
                  <Calendar className="text-blue-600" size={20} />
                </div>
                <div className="flex-1 text-left">
                  <p className="mb-1 text-[10px] font-black uppercase leading-none tracking-widest text-gray-400">Check-in</p>
                  <input
                    type="date"
                    className="w-full cursor-pointer bg-transparent font-extrabold text-gray-800 outline-none"
                    value={searchQuery.date}
                    onChange={(event) => setSearchQuery((current) => ({ ...current, date: event.target.value }))}
                  />
                </div>
              </div>

              <div className="hidden h-10 w-px bg-gray-100 md:block" />

              <div className="group flex w-full flex-1 items-center gap-4 rounded-2xl p-3 transition-colors hover:bg-slate-50">
                <div className="rounded-xl bg-blue-50 p-3 transition-colors group-hover:bg-blue-100">
                  <Users className="text-blue-600" size={20} />
                </div>
                <div className="flex-1 text-left">
                  <p className="mb-1 text-[10px] font-black uppercase leading-none tracking-widest text-gray-400">Guests</p>
                  <select
                    className="w-full cursor-pointer appearance-none bg-transparent font-extrabold text-gray-800 outline-none"
                    value={searchQuery.guests}
                    onChange={(event) => setSearchQuery((current) => ({ ...current, guests: event.target.value }))}
                  >
                    <option value="1">1 Guest</option>
                    <option value="2">2 Guests</option>
                    <option value="3">3 Guests</option>
                    <option value="4">4 Guests</option>
                  </select>
                </div>
              </div>

              <button onClick={handleSearch} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-10 py-4 font-black text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 active:scale-95 md:w-auto">
                <Search size={20} />
                Search
              </button>
            </div>
          </motion.div>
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

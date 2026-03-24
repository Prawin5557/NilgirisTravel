import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Mountain, Star } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getAdventuresCatalog } from "../services/travelCatalogService";
import { formatCurrency } from "../utils/invoice";

const categories = ["All", "Trekking", "Camping", "Water", "Cycling", "Sightseeing", "Photography"];

export default function Adventures() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState("All");
  const [travelDate, setTravelDate] = useState(new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10));
  const [travelerCount, setTravelerCount] = useState(1);
  const [adventures, setAdventures] = useState([]);

  useEffect(() => {
    getAdventuresCatalog().then(setAdventures);
  }, []);

  const filtered = useMemo(
    () => adventures.filter((item) => activeTab === "All" || item.category === activeTab),
    [activeTab, adventures],
  );

  const handleBook = (item) => {
    if (!isAuthenticated) {
      toast.info("Sign in to continue to adventure billing.");
      navigate("/login");
      return;
    }

    navigate("/billing", {
      state: {
        type: "Adventure",
        adventureId: item.id,
        title: item.title,
        location: "Nilgiris",
        travelers: travelerCount,
        travelDate,
        travelDateLabel: new Date(travelDate).toLocaleDateString("en-IN"),
        totalAmount: item.price * travelerCount,
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#fcfcfd] pb-20">
      <section className="relative flex h-[50vh] items-center justify-center overflow-hidden bg-slate-900">
        <img src="https://images.unsplash.com/photo-1472396961693-142e6e269027?q=80&w=2000" className="absolute inset-0 h-full w-full object-cover opacity-60" alt="Adventures" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-[#fcfcfd]" />
        <div className="relative z-10 max-w-4xl px-6 text-center">
          <span className="rounded-full bg-blue-600 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-white">Unleash the Explorer</span>
          <h1 className="mt-6 text-5xl font-black tracking-tight text-white md:text-7xl">Nilgiris Adventures</h1>
          <p className="mt-4 text-lg text-white/80">Every activity now books through the same payment, billing, and downloadable invoice flow.</p>
        </div>
      </section>

      <div className="mx-auto -mt-12 max-w-7xl px-6">
        <div className="rounded-[2.5rem] border border-white bg-white p-6 shadow-2xl shadow-slate-200">
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <button key={cat} onClick={() => setActiveTab(cat)} className={`rounded-2xl px-5 py-3 text-sm font-black transition ${activeTab === cat ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500"}`}>
                {cat}
              </button>
            ))}
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <input type="date" value={travelDate} onChange={(event) => setTravelDate(event.target.value)} className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 font-bold text-slate-900 outline-none" />
            <input type="number" min="1" max="10" value={travelerCount} onChange={(event) => setTravelerCount(Number(event.target.value))} className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 font-bold text-slate-900 outline-none" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <motion.div key={item.id} whileHover={{ y: -8 }} className="overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white shadow-sm">
              <div className="relative h-72 overflow-hidden">
                <img src={item.image} alt={item.title} className="h-full w-full object-cover transition duration-700 hover:scale-110" />
                <div className="absolute left-5 top-5 rounded-xl bg-white/90 px-4 py-2 text-xs font-black text-slate-900">{item.category}</div>
                <div className="absolute right-5 top-5 rounded-xl bg-black/40 px-3 py-2 text-xs font-black text-white">
                  <Star size={14} className="mr-1 inline fill-yellow-400 text-yellow-400" /> {item.rating}
                </div>
              </div>
              <div className="p-8">
                <div className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-slate-400">
                  <span className="flex items-center gap-1"><Clock size={14} className="text-blue-600" /> {item.duration}</span>
                  <span className="flex items-center gap-1"><Mountain size={14} className="text-blue-600" /> {item.difficulty}</span>
                </div>
                <h2 className="mt-4 text-2xl font-black text-slate-900">{item.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-500">{item.desc}</p>
                <div className="mt-6 flex items-end justify-between border-t border-slate-100 pt-6">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">Total at billing</p>
                    <p className="mt-2 text-2xl font-black text-slate-900">{formatCurrency(item.price * travelerCount)}</p>
                  </div>
                  <button onClick={() => handleBook(item)} className="rounded-2xl bg-slate-900 px-5 py-4 font-black text-white transition hover:bg-blue-600">
                    Book
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6">
        <div className="rounded-[3rem] bg-gradient-to-br from-blue-700 to-indigo-900 p-12 text-white">
          <h2 className="text-3xl font-black">Need a mixed itinerary?</h2>
          <p className="mt-3 max-w-2xl text-blue-100">Book an activity here, then combine it with transfers, hotels, and packages from the same account.</p>
          <button onClick={() => navigate("/packages")} className="mt-8 flex items-center gap-3 rounded-2xl bg-white px-8 py-4 font-black text-blue-900 transition hover:bg-blue-50">
            View Packages <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

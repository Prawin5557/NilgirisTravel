import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Camera,
  Car,
  ChevronRight,
  Clock,
  Hotel,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Utensils,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getPackagesCatalog } from "../services/travelCatalogService";
import { formatCurrency } from "../utils/invoice";

const categories = ["All", "Family", "Honeymoon", "Adventure", "Solo"];

export default function Packages() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState("All");
  const [travelerCount, setTravelerCount] = useState(2);
  const [travelDate, setTravelDate] = useState(
    new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
  );
  const [packages, setPackages] = useState([]);
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadPackages = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await getPackagesCatalog();
        if (!active) return;
        setPackages(response);
        setSelectedPackageId(response[0]?.id || null);
      } catch (loadError) {
        if (!active) return;
        setError(loadError.response?.data?.error || "Package catalog is unavailable right now.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadPackages();
    return () => {
      active = false;
    };
  }, []);

  const filteredPackages = useMemo(
    () => packages.filter((item) => activeTab === "All" || item.category === activeTab),
    [activeTab, packages],
  );

  const selectedPackage =
    filteredPackages.find((item) => item.id === selectedPackageId) || filteredPackages[0] || null;

  useEffect(() => {
    if (!filteredPackages.length) {
      setSelectedPackageId(null);
      return;
    }

    const exists = filteredPackages.some((item) => item.id === selectedPackageId);
    if (!exists) {
      setSelectedPackageId(filteredPackages[0].id);
    }
  }, [filteredPackages, selectedPackageId]);

  const handleBook = (pkg) => {
    if (!isAuthenticated) {
      toast.info("Sign in to continue to package billing.");
      navigate("/login");
      return;
    }

    navigate("/billing", {
      state: {
        type: "Package",
        packageId: pkg.id,
        title: pkg.title,
        location: "Nilgiris",
        travelers: travelerCount,
        travelDate,
        travelDateLabel: new Date(travelDate).toLocaleDateString("en-IN"),
        totalAmount: pkg.price * travelerCount,
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-20">
      <section className="relative overflow-hidden bg-slate-950">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2000"
            className="h-full w-full object-cover opacity-45"
            alt="Nilgiris landscape"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.6)_0%,rgba(15,23,42,0.56)_42%,rgba(248,250,252,0.96)_86%,rgba(248,250,252,1)_100%)]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-16 md:pb-28 md:pt-24">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-500/15 px-5 py-2 text-[10px] font-black uppercase tracking-[0.35em] text-blue-200 backdrop-blur-md">
              <Sparkles size={14} />
              Curated Journeys
            </div>
            <h1 className="mt-6 text-5xl font-black tracking-tight text-white md:text-7xl">
              Bespoke Nilgiris Packages
            </h1>
            <p className="mt-5 max-w-2xl text-lg font-medium leading-relaxed text-slate-200">
              Family escapes, honeymoon stays, and experience-led itineraries with direct billing,
              centralized booking updates, and downloadable invoices.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto -mt-12 max-w-7xl px-6 md:-mt-14">
        <div className="relative z-10 rounded-[2.5rem] border border-white/80 bg-white/90 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.12)] backdrop-blur-xl">
          <div className="grid gap-5 xl:grid-cols-[1.4fr,0.8fr,0.8fr]">
            <div>
              <p className="mb-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
                Trip Style
              </p>
              <div className="flex flex-wrap gap-3">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveTab(cat)}
                    className={`rounded-2xl px-5 py-3 text-xs font-black uppercase tracking-widest transition ${
                      activeTab === cat
                        ? "bg-slate-900 text-white shadow-lg shadow-slate-200"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <FilterField
              icon={<Calendar size={18} className="text-blue-600" />}
              label="Departure Date"
            >
              <input
                type="date"
                value={travelDate}
                onChange={(event) => setTravelDate(event.target.value)}
                className="w-full bg-transparent font-black text-slate-900 outline-none"
              />
            </FilterField>

            <FilterField
              icon={<Users size={18} className="text-blue-600" />}
              label="Travelers"
            >
              <input
                type="number"
                min="1"
                max="8"
                value={travelerCount}
                onChange={(event) => setTravelerCount(Number(event.target.value))}
                className="w-full bg-transparent font-black text-slate-900 outline-none"
              />
            </FilterField>
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-6 py-14">
        {loading ? (
          <div className="grid gap-10 xl:grid-cols-[1.15fr,0.85fr]">
            <div className="grid gap-8 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-[430px] animate-pulse rounded-[2.5rem] bg-white" />
              ))}
            </div>
            <div className="h-[540px] animate-pulse rounded-[2.5rem] bg-white" />
          </div>
        ) : error ? (
          <div className="rounded-[2.5rem] border border-rose-100 bg-white p-12 text-center">
            <h2 className="text-2xl font-black text-slate-900">Unable to load packages</h2>
            <p className="mt-3 text-slate-500">{error}</p>
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="rounded-[2.5rem] border border-slate-100 bg-white p-12 text-center">
            <h2 className="text-2xl font-black text-slate-900">No packages found</h2>
            <p className="mt-3 text-slate-500">Try a different travel style or date.</p>
          </div>
        ) : (
          <div className="grid gap-10 xl:grid-cols-[1.15fr,0.85fr]">
            <div className="grid gap-8 md:grid-cols-2">
              {filteredPackages.map((pkg, index) => {
                const isSelected = selectedPackageId === pkg.id;
                return (
                  <motion.button
                    key={pkg.id}
                    type="button"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -6 }}
                    onClick={() => setSelectedPackageId(pkg.id)}
                    className={`group flex h-full flex-col overflow-hidden rounded-[2.5rem] border bg-white text-left transition-all ${
                      isSelected
                        ? "border-blue-600 shadow-[0_24px_60px_rgba(59,130,246,0.18)]"
                        : "border-slate-100 shadow-sm hover:border-slate-200 hover:shadow-xl"
                    }`}
                  >
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={pkg.image}
                        alt={pkg.title}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                      <div className="absolute left-5 top-5 flex items-center gap-3">
                        <span className="rounded-full bg-white/90 px-4 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-slate-900">
                          {pkg.tag}
                        </span>
                        <span className="rounded-full bg-slate-900/70 px-3 py-2 text-xs font-black text-white backdrop-blur-md">
                          <Star size={14} className="mr-1 inline fill-yellow-400 text-yellow-400" />
                          {pkg.rating}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-7">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-blue-600">
                          <Clock size={16} />
                          <span className="text-[11px] font-black uppercase tracking-[0.22em]">
                            {pkg.duration}
                          </span>
                        </div>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">
                          {pkg.category}
                        </span>
                      </div>

                      <h2 className="mt-4 text-2xl font-black text-slate-900">{pkg.title}</h2>
                      <p className="mt-3 text-sm leading-relaxed text-slate-500">{pkg.description}</p>

                      <div className="mt-5 flex flex-wrap gap-3">
                        {pkg.includes.map((item) => (
                          <div
                            key={item}
                            className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm font-bold text-slate-500"
                          >
                            {item === "hotel" && <Hotel size={16} />}
                            {item === "cab" && <Car size={16} />}
                            {item === "food" && <Utensils size={16} />}
                            {item === "camera" && <Camera size={16} />}
                            <span className="capitalize">{item}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-6">
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                            Total at billing
                          </p>
                          <div className="mt-2 flex items-center gap-3">
                            <p className="text-2xl font-black text-slate-900">
                              {formatCurrency(pkg.price * travelerCount)}
                            </p>
                            <span className="text-sm font-bold text-slate-300 line-through">
                              {formatCurrency(pkg.oldPrice * travelerCount)}
                            </span>
                          </div>
                        </div>
                        <div
                          className={`rounded-2xl p-4 transition ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : "bg-slate-100 text-slate-500 group-hover:bg-slate-900 group-hover:text-white"
                          }`}
                        >
                          <ChevronRight size={20} />
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <div className="xl:sticky xl:top-28 xl:self-start">
              {selectedPackage ? (
                <div className="overflow-hidden rounded-[2.75rem] bg-slate-900 text-white shadow-[0_28px_80px_rgba(15,23,42,0.28)]">
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={selectedPackage.image}
                      alt={selectedPackage.title}
                      className="h-full w-full object-cover opacity-75"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6">
                      <div className="mb-3 inline-flex rounded-full bg-blue-500/20 px-4 py-2 text-[10px] font-black uppercase tracking-[0.25em] text-blue-200 backdrop-blur-md">
                        Package Summary
                      </div>
                      <h2 className="text-3xl font-black">{selectedPackage.title}</h2>
                    </div>
                  </div>

                  <div className="p-8">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <SummaryTile
                        icon={<MapPin size={16} />}
                        label="Destination"
                        value="Nilgiris"
                      />
                      <SummaryTile
                        icon={<Calendar size={16} />}
                        label="Departure"
                        value={new Date(travelDate).toLocaleDateString("en-IN")}
                      />
                      <SummaryTile
                        icon={<Users size={16} />}
                        label="Travelers"
                        value={`${travelerCount} guest${travelerCount > 1 ? "s" : ""}`}
                      />
                      <SummaryTile
                        icon={<ShieldCheck size={16} />}
                        label="Billing Flow"
                        value="Invoice + updates"
                      />
                    </div>

                    <div className="mt-8 rounded-[2rem] bg-white/5 p-6">
                      <div className="flex items-center justify-between text-sm font-bold text-white/70">
                        <span>Package base</span>
                        <span>{formatCurrency(selectedPackage.price * travelerCount)}</span>
                      </div>
                      <div className="mt-4 flex items-center justify-between text-sm font-bold text-white/70">
                        <span>Trip style</span>
                        <span>{selectedPackage.category}</span>
                      </div>
                      <div className="mt-6 border-t border-white/10 pt-6">
                        <div className="flex items-end justify-between gap-4">
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-200">
                              Payable Now
                            </p>
                            <p className="mt-2 text-4xl font-black">
                              {formatCurrency(selectedPackage.price * travelerCount)}
                            </p>
                          </div>
                          <div className="rounded-2xl bg-emerald-400/15 px-4 py-2 text-[10px] font-black uppercase tracking-[0.24em] text-emerald-300">
                            Price Locked
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 space-y-4">
                      <button
                        onClick={() => handleBook(selectedPackage)}
                        className="flex w-full items-center justify-center gap-3 rounded-2xl bg-blue-600 px-6 py-5 text-lg font-black transition hover:bg-blue-500"
                      >
                        Continue to Billing
                        <ArrowRight size={18} />
                      </button>
                      <button
                        onClick={() => navigate("/cab")}
                        className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/15 px-6 py-4 font-black text-white/90 transition hover:border-white/30 hover:bg-white/5"
                      >
                        Add Cab Transfer
                        <ChevronRight size={18} />
                      </button>
                    </div>

                    <div className="mt-8 rounded-[1.75rem] bg-amber-50 p-5 text-slate-900">
                      <p className="text-[10px] font-black uppercase tracking-[0.28em] text-amber-600">
                        Included After Payment
                      </p>
                      <div className="mt-4 space-y-3 text-sm font-medium text-slate-600">
                        <p>Billing page confirmation</p>
                        <p>Downloadable invoice</p>
                        <p>Booking updates in My Bookings</p>
                        <p>SMS and email confirmation records</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function FilterField({ icon, label, children }) {
  return (
    <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 px-5 py-4">
      <div className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.28em] text-slate-400">
        {icon}
        {label}
      </div>
      {children}
    </div>
  );
}

function SummaryTile({ icon, label, value }) {
  return (
    <div className="rounded-[1.5rem] bg-white/5 p-4">
      <div className="flex items-center gap-2 text-blue-200">
        {icon}
        <span className="text-[10px] font-black uppercase tracking-[0.24em] text-white/55">
          {label}
        </span>
      </div>
      <p className="mt-3 text-sm font-black text-white">{value}</p>
    </div>
  );
}

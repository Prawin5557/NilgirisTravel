import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpDown,
  Briefcase,
  Calendar,
  Car,
  CheckCircle2,
  ChevronRight,
  Clock3,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
  AlertCircle,
  Loader,
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getCabOptions } from "../services/travelCatalogService";
import { formatCurrency } from "../utils/invoice";
import { validators, validateSearchParams } from "../utils/validators";
import { parseApiError, logError, getUserFriendlyMessage } from "../utils/errorHandler";
import { debounce } from "../utils/helpers";

// Constants
const TRIP_TYPES = [
  { id: "outstation", label: "Outstation", hint: "Intercity travel", description: "Travel between cities" },
  { id: "local", label: "Local", hint: "In-city rides", description: "City-wide transportation" },
  { id: "airport", label: "Airport", hint: "Pickup and drop", description: "Airport transfers" },
];

const POPULAR_ROUTES = [
  { from: "Ooty", to: "Coonoor", distance: 21 },
  { from: "Ooty", to: "Coimbatore Airport", distance: 100 },
  { from: "Mettupalayam", to: "Ooty", distance: 46 },
  { from: "Coonoor", to: "Kotagiri", distance: 27 },
];

const MIN_ADVANCE_HOURS = 2;
const MAX_PASSENGERS = 8;
const MAX_BAGS = 6;

/**
 * Calculate minimum date for booking
 */
function getMinBookingDate() {
  const now = new Date();
  now.setHours(now.getHours() + MIN_ADVANCE_HOURS);
  return now.toISOString().slice(0, 16);
}

/**
 * Calculate estimated fare
 */
function calculateEstimatedFare(baseRate, tripType, passengers, bags, distance) {
  const tripMultiplier = {
    airport: 1.12,
    local: 0.88,
    outstation: 1,
  }[tripType] || 1;

  const passengerSurcharge = passengers > 4 ? 1.1 : 1;
  const bagSurcharge = bags > 3 ? 1.05 : 1;
  const distanceFare = distance * 14;

  return Math.round((baseRate + distanceFare) * tripMultiplier * passengerSurcharge * bagSurcharge);
}

/**
 * Calculate route distance with deterministic seed
 */
function calculateRouteDistance(pickup, drop, tripType) {
  if (!pickup || !drop) return 0;

  const seed = Math.abs(
    pickup.length * 9 + drop.length * 13 + (tripType || "").length * 11
  );
  const base = (seed % 70) + 18;

  if (tripType === "local") return Math.max(12, base - 18);
  if (tripType === "airport") return base + 10;
  return base;
}

export default function Cab() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  // Form State
  const [tripType, setTripType] = useState("outstation");
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [travelDate, setTravelDate] = useState(getMinBookingDate());
  const [passengers, setPassengers] = useState(2);
  const [bags, setBags] = useState(2);

  // Data State
  const [rides, setRides] = useState([]);
  const [selectedRideId, setSelectedRideId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useState(null);
  const [searchTouched, setSearchTouched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [surgeMultiplier, setSurgeMultiplier] = useState(1);
  const [showMap, setShowMap] = useState(true);
  const [recentSearches, setRecentSearches] = useState([]);

  /**
   * Load available cabs
   */
  useEffect(() => {
    let isMounted = true;

    const loadRides = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await getCabOptions();
        
        if (!isMounted) return;

        if (!Array.isArray(response)) {
          throw new Error("Invalid response format");
        }

        setRides(response);
      } catch (err) {
        if (!isMounted) return;

        const appError = parseApiError(err);
        logError(appError, { context: "loadRides" });
        setError(getUserFriendlyMessage(appError));
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadRides();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setSurgeMultiplier((prev) => {
        const next = parseFloat((prev + (Math.random() * 0.06 - 0.02)).toFixed(2));
        return Math.min(Math.max(next, 0.9), 1.35);
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("nilgiris_recent_cab_searches");
    if (stored) {
      try {
        setRecentSearches(JSON.parse(stored));
      } catch {
        setRecentSearches([]);
      }
    }
  }, []);

  const updateRecentSearches = useCallback(
    (entry) => {
      setRecentSearches((current) => {
        const updated = [entry, ...current.filter((item) => item.pickup !== entry.pickup || item.drop !== entry.drop)].slice(0, 6);
        try {
          localStorage.setItem("nilgiris_recent_cab_searches", JSON.stringify(updated));
        } catch {
          // ignore storage issues
        }
        return updated;
      });
    },
    [setRecentSearches],
  );

  /**
   * Swap pickup and drop locations
   */
  const swapLocations = useCallback(() => {
    const temp = pickup;
    setPickup(drop);
    setDrop(temp);
  }, [pickup, drop]);

  /**
   * Validate search inputs
   */
  const validateSearch = useCallback(() => {
    const pickupTrim = pickup.trim();
    const dropTrim = drop.trim();

    if (!pickupTrim || !dropTrim) {
      return "Enter both pickup and drop locations.";
    }

    if (pickupTrim.toLowerCase() === dropTrim.toLowerCase()) {
      return "Pickup and drop locations must be different.";
    }

    if (!travelDate) {
      return "Select pickup date and time.";
    }

    // Check if date is in the past
    const selectedDate = new Date(travelDate);
    const minDate = new Date();
    minDate.setHours(minDate.getHours() + MIN_ADVANCE_HOURS);

    if (selectedDate < minDate) {
      return `Bookings must be made at least ${MIN_ADVANCE_HOURS} hours in advance.`;
    }

    if (passengers < 1 || passengers > MAX_PASSENGERS) {
      return `Passengers must be between 1 and ${MAX_PASSENGERS}.`;
    }

    if (bags < 0 || bags > MAX_BAGS) {
      return `Bags must be between 0 and ${MAX_BAGS}.`;
    }

    return "";
  }, [pickup, drop, travelDate, passengers, bags]);

  /**
   * Handle search
   */
  const handleSearch = useCallback(() => {
    const validationError = validateSearch();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setSearching(true);
    setSearchTouched(true);

    const nextSearch = {
      pickup: pickup.trim(),
      drop: drop.trim(),
      travelDate,
      passengers,
      bags,
      tripType,
      searchedAt: new Date().toISOString(),
    };

    // Simulate network delay
    setTimeout(() => {
      setSearchParams(nextSearch);
      updateRecentSearches(nextSearch);
      setSearching(false);
    }, 300);
  }, [validateSearch, pickup, drop, travelDate, passengers, bags, tripType, updateRecentSearches]);

  /**
   * Calculate route distance
   */
  const routeDistance = useMemo(() => {
    const source = searchParams || {
      pickup: pickup.trim(),
      drop: drop.trim(),
      tripType,
    };

    return calculateRouteDistance(source.pickup, source.drop, source.tripType);
  }, [pickup, drop, tripType, searchParams]);

  /**
   * Filter and sort available rides
   */
  const availableRides = useMemo(() => {
    if (!searchParams) return [];

    return rides
      .map((ride) => {
        const totalPrice = calculateEstimatedFare(
          ride.baseFare,
          searchParams.tripType,
          searchParams.passengers,
          searchParams.bags,
          routeDistance
        );

        const priceWithSurge = Math.max(0, Math.round(totalPrice * surgeMultiplier));

        const fitScore =
          (ride.seats >= searchParams.passengers ? 20 : -20) +
          (ride.bags >= searchParams.bags ? 10 : -10) +
          (ride.category === "Luxury" ? 3 : 0);

        return {
          ...ride,
          totalPrice,
          dynamicPrice: priceWithSurge,
          etaLabel: ride.eta || "5 mins",
          distance: routeDistance,
          surgeMultiplier,
          recommended: fitScore > 15,
          available: ride.seats >= searchParams.passengers && ride.bags >= Math.min(searchParams.bags, 5),
        };
      })
      .filter((ride) => ride.available)
      .sort((a, b) => {
        if (a.recommended && !b.recommended) return -1;
        if (!a.recommended && b.recommended) return 1;
        return a.dynamicPrice - b.dynamicPrice;
      });
  }, [rides, routeDistance, searchParams, surgeMultiplier]);

  useEffect(() => {
    const routeState = location.state || {};
    if (routeState.from || routeState.to || routeState.date) {
      const parsedDate = routeState.date ? new Date(routeState.date).toISOString().slice(0, 16) : getMinBookingDate();
      const parsedPassengers = routeState.passengers ? Number(routeState.passengers) : 2;
      const parsedBags = routeState.bags ? Number(routeState.bags) : 2;

      setTripType(routeState.tripType || "outstation");
      setPickup(routeState.from || "");
      setDrop(routeState.to || "");
      setTravelDate(parsedDate);
      setPassengers(parsedPassengers);
      setBags(parsedBags);

      const nextSearch = {
        pickup: routeState.from || "",
        drop: routeState.to || "",
        travelDate: parsedDate,
        passengers: parsedPassengers,
        bags: parsedBags,
        tripType: routeState.tripType || "outstation",
        searchedAt: new Date().toISOString(),
      };
      setSearchParams(nextSearch);
    }

    if (!availableRides.length) {
      setSelectedRideId(null);
      return;
    }

    const exists = availableRides.some((ride) => ride.id === selectedRideId);
    if (!exists) {
      setSelectedRideId(availableRides[0].id);
    }
  }, [availableRides, selectedRideId]);

  const selectedRide =
    availableRides.find((ride) => ride.id === selectedRideId) || availableRides[0] || null;

  /**
   * Calculate estimated duration
   */
  const estimatedDuration = useMemo(() => {
    if (!routeDistance) return "TBD";
    const minutes = Math.max(25, routeDistance * 3);
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours} hr ${mins} min` : `${mins} min`;
  }, [routeDistance]);

  /**
   * Handle quick route selection
   */
  const handleQuickRoute = useCallback((route) => {
    setPickup(route.from);
    setDrop(route.to);
    setSearchTouched(false);
  }, []);

  /**
   * Handle continue to billing
   */
  const handleContinue = useCallback(() => {
    if (!searchParams) {
      toast.error("Search for cabs first.");
      return;
    }

    if (!selectedRide) {
      toast.error("Select an available cab before continuing.");
      return;
    }

    if (!isAuthenticated) {
      toast.info("Sign in to continue to billing.");
      navigate("/login");
      return;
    }

    navigate("/billing", {
      state: {
        type: "Cab",
        rideId: selectedRide.id,
        title: selectedRide.name,
        location: `${searchParams.pickup} to ${searchParams.drop}`,
        from: searchParams.pickup,
        to: searchParams.drop,
        tripType: searchParams.tripType,
        passengers: searchParams.passengers,
        bags: searchParams.bags,
        travelDate: searchParams.travelDate,
        travelDateLabel: new Date(searchParams.travelDate).toLocaleString("en-IN"),
        totalAmount: selectedRide.dynamicPrice || selectedRide.totalPrice,
        distance: routeDistance,
        estimatedDuration,
      },
    });
  }, [searchParams, selectedRide, isAuthenticated, navigate, routeDistance, estimatedDuration]);

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-20">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="rounded-[2.5rem] border border-white/80 bg-white/90 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.12)] backdrop-blur-xl">
          <div className="grid gap-5 xl:grid-cols-[1.15fr,1fr,1fr,auto]">
            <div>
              <p className="mb-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
                Trip Type
              </p>
              <div className="flex flex-wrap gap-3">
                {TRIP_TYPES.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setTripType(type.id)}
                    className={`rounded-2xl px-5 py-3 text-left text-xs font-black uppercase tracking-widest transition ${
                      tripType === type.id
                        ? "bg-slate-900 text-white shadow-lg shadow-slate-200"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                    }`}
                  >
                    <span className="block">{type.label}</span>
                    <span
                      className={`mt-1 block text-[9px] tracking-[0.24em] ${
                        tripType === type.id ? "text-white/60" : "text-slate-400"
                      }`}
                    >
                      {type.hint}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <Field icon={<MapPin size={18} className="text-blue-600" />} label="Pickup Location">
              <input
                value={pickup}
                onChange={(event) => setPickup(event.target.value)}
                placeholder="Enter pickup point"
                className="w-full bg-transparent font-black text-slate-900 outline-none placeholder:text-slate-400"
              />
            </Field>

            <Field icon={<MapPin size={18} className="text-rose-600" />} label="Drop Location">
              <input
                value={drop}
                onChange={(event) => setDrop(event.target.value)}
                placeholder="Enter destination"
                className="w-full bg-transparent font-black text-slate-900 outline-none placeholder:text-slate-400"
              />
            </Field>

            <div className="flex items-end justify-end">
              <button
                onClick={swapLocations}
                className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-blue-600 hover:text-blue-600"
              >
                <ArrowUpDown size={18} />
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[1fr,0.8fr,0.8fr,auto]">
            <Field icon={<Calendar size={18} className="text-blue-600" />} label="Pickup Time">
              <input
                type="datetime-local"
                value={travelDate}
                onChange={(event) => setTravelDate(event.target.value)}
                className="w-full bg-transparent font-black text-slate-900 outline-none"
              />
            </Field>

            <Field icon={<Users size={18} className="text-blue-600" />} label="Passengers">
              <input
                type="number"
                min="1"
                max="8"
                value={passengers}
                onChange={(event) => setPassengers(Number(event.target.value))}
                className="w-full bg-transparent font-black text-slate-900 outline-none"
              />
            </Field>

            <Field icon={<Briefcase size={18} className="text-blue-600" />} label="Bags">
              <input
                type="number"
                min="0"
                max="6"
                value={bags}
                onChange={(event) => setBags(Number(event.target.value))}
                className="w-full bg-transparent font-black text-slate-900 outline-none"
              />
            </Field>

            <div className="flex items-end">
              <button
                onClick={handleSearch}
                disabled={loading || !!error}
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-slate-900 px-8 py-4 text-lg font-black text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Search size={18} />
                Search Cabs
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {POPULAR_ROUTES.map((route) => (
              <button
                key={`${route.from}-${route.to}`}
                onClick={() => handleQuickRoute(route)}
                className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-slate-500 transition hover:border-blue-600 hover:text-blue-600"
              >
                {route.from} to {route.to}
              </button>
            ))}
          </div>

          {recentSearches.length > 0 && (
            <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">
              <p className="mb-2 font-black">Recent searches</p>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((entry, idx) => (
                  <button
                    key={`${entry.pickup}-${entry.drop}-${idx}`}
                    onClick={() => {
                      setPickup(entry.pickup);
                      setDrop(entry.drop);
                      setTravelDate(entry.travelDate);
                      setPassengers(entry.passengers);
                      setBags(entry.bags);
                      setTripType(entry.tripType);
                      setSearchTouched(false);
                      setSearchParams(entry);
                    }}
                    className="rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-bold text-blue-700 hover:bg-blue-100"
                  >
                    {entry.pickup} → {entry.drop}
                  </button>
                ))}
              </div>
            </div>
          )}

          {searchParams ? (
            <>
              <div className="mt-6 rounded-[2.25rem] border border-slate-100 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-black text-slate-700">Cab Map & ETA</p>
                  <button
                    onClick={() => setShowMap((prev) => !prev)}
                    className="rounded-full border border-slate-200 px-5 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100"
                  >
                    {showMap ? "Hide Map" : "Show Map"}
                  </button>
                </div>
                {showMap ? (
                  <div className="relative h-64 overflow-hidden rounded-xl border border-slate-100">
                    <img
                      src="https://images.unsplash.com/photo-1493558103817-58b2924bce98?auto=format&fit=crop&w=1200&q=80"
                      alt="Route overview"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute left-4 top-4 rounded-xl bg-white/80 px-3 py-2 text-xs font-black text-slate-900">Live ETA: {estimatedDuration}</div>
                    <div className="absolute right-4 bottom-12 rounded-xl bg-blue-600/80 px-3 py-2 text-xs font-black text-white">Surge x{surgeMultiplier.toFixed(2)}</div>
                    <div className="absolute left-8 bottom-8 flex gap-2">
                      {POPULAR_ROUTES.slice(0, 3).map((route, idx) => (
                        <span key={route.from+route.to} className="rounded-full bg-white/90 px-3 py-1 text-xs font-black text-slate-700">
                          {idx + 1}. {route.from} → {route.to}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="h-64 rounded-xl border border-dashed border-slate-300 bg-slate-50 grid place-items-center text-sm font-black text-slate-400">
                    Map is hidden. Toggle to activate live route preview.
                  </div>
                )}
              </div>

              <div className="mt-8 flex flex-col gap-4 border-t border-slate-100 pt-8 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap gap-4">
                  <Badge icon={<ShieldCheck size={16} />} text="Verified drivers" />
                  <Badge icon={<Zap size={16} />} text="Instant billing" />
                  <Badge icon={<CheckCircle2 size={16} />} text="Booking updates after payment" />
                </div>
                <button
                  onClick={handleContinue}
                  disabled={!selectedRide}
                  className="flex items-center justify-center gap-3 rounded-2xl bg-blue-600 px-8 py-4 text-lg font-black text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                Continue to Billing
                <ChevronRight size={18} />
              </button>
            </div>
          </>
          ) : null}
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-6 py-14">
        {loading ? (
          <div className="grid gap-8 xl:grid-cols-[1.08fr,0.92fr]">
            <div className="grid gap-8 lg:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-[320px] animate-pulse rounded-[2rem] bg-white" />
              ))}
            </div>
            <div className="h-[540px] animate-pulse rounded-[2.5rem] bg-white" />
          </div>
        ) : error ? (
          <div className="rounded-[2.5rem] border border-rose-100 bg-white p-12 text-center">
            <h2 className="text-2xl font-black text-slate-900">Unable to load cabs</h2>
            <p className="mt-3 text-slate-500">{error}</p>
          </div>
        ) : !searchParams ? (
          <div className="rounded-[2.5rem] border border-slate-100 bg-white p-12 text-center">
            <h2 className="text-2xl font-black text-slate-900">Search your route first</h2>
            <p className="mt-3 text-slate-500">
              Enter pickup, drop, date, and traveler details to view available cabs.
            </p>
          </div>
        ) : availableRides.length === 0 ? (
          <div className="rounded-[2.5rem] border border-slate-100 bg-white p-12 text-center">
            <h2 className="text-2xl font-black text-slate-900">No matching cabs available</h2>
            <p className="mt-3 text-slate-500">
              Try reducing passengers or bags, or change your route and pickup time.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 xl:grid-cols-[1.08fr,0.92fr]">
            <div className="grid gap-8 lg:grid-cols-2">
              {availableRides.map((ride, index) => {
                const isSelected = selectedRideId === ride.id;
                const isBestChoice = index === 0; // First ride is best choice
                return (
                  <motion.button
                    key={ride.id}
                    type="button"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -8, scale: 1.02 }}
                    onClick={() => setSelectedRideId(ride.id)}
                    className={`group relative overflow-hidden rounded-3xl bg-white shadow-lg ring-1 transition-all duration-300 ${
                      isSelected
                        ? "ring-[#0EA5E9] shadow-2xl shadow-[#0EA5E9]/20"
                        : "ring-slate-200/50 hover:ring-slate-300/50 hover:shadow-2xl"
                    }`}
                  >
                    {isBestChoice && (
                      <div className="absolute -top-1 -right-1 z-20 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F59E0B]/80 px-4 py-2 text-xs font-black text-white shadow-lg">
                        ⭐ BEST CHOICE
                      </div>
                    )}

                    <div className="relative h-48 overflow-hidden">
                      <img src={ride.image} alt={ride.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-xl font-black text-white">{ride.name}</h3>
                            <p className="text-sm text-white/90">{ride.tag}</p>
                          </div>
                          <div className="text-right">
                            <div className={`text-2xl font-black ${isBestChoice ? 'text-[#F59E0B]' : 'text-white'} drop-shadow-lg`}>
                              {formatCurrency(ride.dynamicPrice || ride.totalPrice)}
                            </div>
                            {surgeMultiplier > 1 && (
                              <div className="text-xs font-bold text-amber-300">
                                Surge x{surgeMultiplier.toFixed(2)}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="mb-4 flex flex-wrap gap-2">
                        {ride.recommended && (
                          <span className="rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#6366F1] px-3 py-1 text-xs font-black text-white">
                            RECOMMENDED
                          </span>
                        )}
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                          {ride.category}
                        </span>
                      </div>

                      <div className="mb-4 grid grid-cols-3 gap-3">
                        <div className="rounded-2xl bg-slate-50 p-3 text-center">
                          <Users size={16} className="mx-auto mb-1 text-slate-500" />
                          <div className="text-xs font-black text-slate-900">{ride.seats}</div>
                          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Seats</div>
                        </div>
                        <div className="rounded-2xl bg-slate-50 p-3 text-center">
                          <Briefcase size={16} className="mx-auto mb-1 text-slate-500" />
                          <div className="text-xs font-black text-slate-900">{ride.bags}</div>
                          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Bags</div>
                        </div>
                        <div className="rounded-2xl bg-emerald-50 p-3 text-center">
                          <Clock3 size={16} className="mx-auto mb-1 text-emerald-600" />
                          <div className="text-xs font-black text-emerald-800">{ride.eta}</div>
                          <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">ETA</div>
                        </div>
                      </div>

                      <div className="mb-4 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <MapPin size={14} className="text-slate-500" />
                          <span className="font-bold text-slate-600">{ride.distance} km</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock3 size={14} className="text-slate-500" />
                          <span className="font-bold text-slate-600">{estimatedDuration}</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {ride.features.slice(0, 3).map((feature, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm text-slate-600">
                            <CheckCircle2 size={14} className="text-emerald-500" />
                            <span className="font-medium">{feature}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-6 flex items-center justify-between">
                        <div className={`rounded-2xl px-4 py-2 text-xs font-black uppercase tracking-widest ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#0EA5E9] to-[#6366F1] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {isSelected ? 'Selected' : 'Select'}
                        </div>
                        <div className={`rounded-2xl p-3 transition-all ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#0EA5E9] to-[#6366F1] text-white shadow-lg'
                            : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'
                        }`}>
                          <Car size={20} />
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {selectedRide ? (
              <div className="xl:sticky xl:top-28 xl:self-start">
                <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white shadow-2xl">
                  <div className="relative overflow-hidden px-8 pb-8 pt-9">
                    <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#6366F1] opacity-20 blur-2xl" />
                    <div className="absolute -left-8 -bottom-8 h-24 w-24 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F59E0B] opacity-20 blur-2xl" />
                    <p className="relative text-xs font-black uppercase tracking-widest text-[#0EA5E9]">
                      Ride Summary
                    </p>
                    <h2 className="relative mt-3 text-3xl font-black">{selectedRide.name}</h2>
                    <p className="relative mt-2 text-sm font-bold text-white/70">
                      {searchParams.pickup} → {searchParams.drop}
                    </p>
                  </div>

                  <div className="p-8">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl bg-white/5 p-4 backdrop-blur-sm">
                        <div className="flex items-center gap-2 text-[#0EA5E9]">
                          <MapPin size={16} />
                          <span className="text-xs font-black uppercase tracking-widest text-white/60">Route</span>
                        </div>
                        <p className="mt-2 text-sm font-bold text-white">{searchParams.pickup} to {searchParams.drop}</p>
                      </div>
                      <div className="rounded-2xl bg-white/5 p-4 backdrop-blur-sm">
                        <div className="flex items-center gap-2 text-[#0EA5E9]">
                          <Calendar size={16} />
                          <span className="text-xs font-black uppercase tracking-widest text-white/60">Pickup</span>
                        </div>
                        <p className="mt-2 text-sm font-bold text-white">{new Date(searchParams.travelDate).toLocaleString("en-IN")}</p>
                      </div>
                      <div className="rounded-2xl bg-white/5 p-4 backdrop-blur-sm">
                        <div className="flex items-center gap-2 text-[#6366F1]">
                          <Users size={16} />
                          <span className="text-xs font-black uppercase tracking-widest text-white/60">Travelers</span>
                        </div>
                        <p className="mt-2 text-sm font-bold text-white">{searchParams.passengers} passengers</p>
                      </div>
                      <div className="rounded-2xl bg-white/5 p-4 backdrop-blur-sm">
                        <div className="flex items-center gap-2 text-[#6366F1]">
                          <Clock3 size={16} />
                          <span className="text-xs font-black uppercase tracking-widest text-white/60">Duration</span>
                        </div>
                        <p className="mt-2 text-sm font-bold text-white">{estimatedDuration}</p>
                      </div>
                    </div>

                    <div className="mt-8 rounded-2xl bg-gradient-to-r from-white/10 to-white/5 p-6 backdrop-blur-sm">
                      <div className="grid gap-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white/70">Cab type</span>
                          <span className="font-black text-white">{selectedRide.name}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white/70">Trip distance</span>
                          <span className="font-black text-white">{routeDistance} km</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white/70">Trip type</span>
                          <span className="font-black text-white capitalize">{searchParams.tripType}</span>
                        </div>
                      </div>
                      <div className="mt-6 border-t border-white/10 pt-6">
                        <div className="flex items-end justify-between gap-4">
                          <div>
                            <p className="text-xs font-black uppercase tracking-widest text-[#0EA5E9]">
                              Payable Now
                            </p>
                            <p className="mt-2 text-4xl font-black text-white">
                              {formatCurrency(selectedRide.dynamicPrice || selectedRide.totalPrice)}
                            </p>
                            <p className="text-xs text-white/60">
                              {surgeMultiplier > 1
                                ? `Live dynamic pricing (x${surgeMultiplier.toFixed(2)})`
                                : "Stable pricing"}
                            </p>
                          </div>
                          <div className="rounded-2xl bg-gradient-to-r from-[#F59E0B] to-[#F59E0B]/80 px-4 py-2 text-xs font-black uppercase tracking-widest text-white shadow-lg">
                            Price Lock
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 rounded-2xl bg-gradient-to-r from-[#F59E0B]/10 to-[#F59E0B]/5 p-5 backdrop-blur-sm">
                      <p className="text-xs font-black uppercase tracking-widest text-[#F59E0B]">
                        After Booking
                      </p>
                      <div className="mt-4 space-y-3 text-sm font-medium text-white/80">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-[#F59E0B]" />
                          <span>Billing page with customer details</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-[#F59E0B]" />
                          <span>Cab booking added to My Bookings</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-[#F59E0B]" />
                          <span>Invoice download after payment</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-[#F59E0B]" />
                          <span>SMS and email confirmation records</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8">
                      <button
                        onClick={handleContinue}
                        className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#0EA5E9] to-[#6366F1] px-6 py-5 text-lg font-black text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl"
                      >
                        Continue to Billing
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}

function Field({ icon, label, children }) {
  return (
    <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 px-5 py-4">
      <div className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">
        {icon}
        {label}
      </div>
      {children}
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-50 px-4 py-3">
      <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-black text-slate-900">{value}</p>
    </div>
  );
}

function Badge({ icon, text }) {
  return (
    <div className="flex items-center gap-2 text-sm font-black text-slate-500">
      <div className="text-blue-600">{icon}</div>
      {text}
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

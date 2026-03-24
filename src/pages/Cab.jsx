import React, { useEffect, useMemo, useState, useCallback } from "react";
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

    // Simulate network delay
    setTimeout(() => {
      setSearchParams({
        pickup: pickup.trim(),
        drop: drop.trim(),
        travelDate,
        passengers,
        bags,
        tripType,
      });
      setSearching(false);
    }, 300);
  }, [validateSearch, pickup, drop, travelDate, passengers, bags, tripType]);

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

        const fitScore =
          (ride.seats >= searchParams.passengers ? 20 : -20) +
          (ride.bags >= searchParams.bags ? 10 : -10) +
          (ride.category === "Luxury" ? 3 : 0);

        return {
          ...ride,
          totalPrice,
          etaLabel: ride.eta || "5 mins",
          distance: routeDistance,
          recommended: fitScore > 15,
          available: ride.seats >= searchParams.passengers && ride.bags >= Math.min(searchParams.bags, 5),
        };
      })
      .filter((ride) => ride.available)
      .sort((a, b) => {
        if (a.recommended && !b.recommended) return -1;
        if (!a.recommended && b.recommended) return 1;
        return a.totalPrice - b.totalPrice;
      });
  }, [rides, routeDistance, searchParams]);

  useEffect(() => {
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
        totalAmount: selectedRide.totalPrice,
        distance: routeDistance,
        estimatedDuration,
      },
    });
  }, [searchParams, selectedRide, isAuthenticated, navigate, routeDistance, estimatedDuration]);

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-20">
      <section className="relative overflow-hidden bg-slate-950">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.28),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(14,116,144,0.22),transparent_26%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.78)_0%,rgba(15,23,42,0.72)_50%,rgba(248,250,252,0.98)_100%)]" />

        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-16 md:pb-28 md:pt-24">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-500/10 px-5 py-2 text-[10px] font-black uppercase tracking-[0.34em] text-blue-200 backdrop-blur-md">
              <Sparkles size={14} />
              Premium Transfers
            </div>
            <h1 className="mt-6 text-5xl font-black tracking-tight text-white md:text-7xl">
              Search Cabs by Your Route
            </h1>
            <p className="mt-5 max-w-2xl text-lg font-medium leading-relaxed text-slate-200">
              Enter pickup and drop, check available cabs with fare and trip details, then continue
              to billing only after selecting the right ride.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto -mt-12 max-w-7xl px-6 md:-mt-14">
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

          {searchParams ? (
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
                return (
                  <motion.button
                    key={ride.id}
                    type="button"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -6 }}
                    onClick={() => setSelectedRideId(ride.id)}
                    className={`rounded-[2rem] border-2 bg-white p-6 text-left transition ${
                      isSelected
                        ? "border-blue-600 shadow-[0_24px_60px_rgba(59,130,246,0.16)]"
                        : "border-transparent shadow-sm hover:border-slate-200 hover:shadow-xl"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <img src={ride.image} alt={ride.name} className="h-16 w-24 object-contain" />
                      <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">
                          Total Fare
                        </p>
                        <p className="mt-2 text-2xl font-black text-slate-900">
                          {formatCurrency(ride.totalPrice)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6">
                      <div className="flex flex-wrap items-center gap-3">
                        {ride.recommended ? (
                          <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">
                            Recommended
                          </span>
                        ) : null}
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                          {ride.tag}
                        </span>
                      </div>
                      <h2 className="mt-4 text-2xl font-black text-slate-900">{ride.name}</h2>
                      <div className="mt-4 flex flex-wrap gap-3 text-xs font-black text-slate-500">
                        <span className="rounded-full bg-slate-100 px-3 py-2">
                          <Users size={14} className="mr-1 inline" /> {ride.seats}
                        </span>
                        <span className="rounded-full bg-slate-100 px-3 py-2">
                          <Briefcase size={14} className="mr-1 inline" /> {ride.bags}
                        </span>
                        <span className="rounded-full bg-emerald-50 px-3 py-2 text-emerald-600">
                          <Star size={14} className="mr-1 inline fill-current" /> {ride.eta}
                        </span>
                      </div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <MiniStat label="Distance" value={`${ride.distance} km`} />
                        <MiniStat label="ETA" value={estimatedDuration} />
                      </div>
                      <div className="mt-5 space-y-2 text-sm text-slate-500">
                        {ride.features.map((feature) => (
                          <p key={feature}>{feature}</p>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                      <span className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">
                        {isSelected ? "Selected Cab" : "Choose Cab"}
                      </span>
                      <div
                        className={`rounded-2xl p-4 transition ${
                          isSelected ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <Car size={20} />
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {selectedRide ? (
              <div className="xl:sticky xl:top-28 xl:self-start">
                <div className="overflow-hidden rounded-[2.75rem] bg-slate-900 text-white shadow-[0_28px_80px_rgba(15,23,42,0.28)]">
                  <div className="relative overflow-hidden border-b border-white/10 px-8 pb-8 pt-9">
                    <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-blue-500/20 blur-3xl" />
                    <p className="relative text-[10px] font-black uppercase tracking-[0.3em] text-blue-300">
                      Ride Summary
                    </p>
                    <h2 className="relative mt-3 text-3xl font-black">{selectedRide.name}</h2>
                    <p className="relative mt-2 text-sm font-bold text-white/70">
                      {searchParams.pickup} to {searchParams.drop}
                    </p>
                  </div>

                  <div className="p-8">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <SummaryTile
                        icon={<MapPin size={16} />}
                        label="Route"
                        value={`${searchParams.pickup} to ${searchParams.drop}`}
                      />
                      <SummaryTile
                        icon={<Calendar size={16} />}
                        label="Pickup"
                        value={new Date(searchParams.travelDate).toLocaleString("en-IN")}
                      />
                      <SummaryTile
                        icon={<Users size={16} />}
                        label="Travelers"
                        value={`${searchParams.passengers} passengers`}
                      />
                      <SummaryTile
                        icon={<Clock3 size={16} />}
                        label="Duration"
                        value={estimatedDuration}
                      />
                    </div>

                    <div className="mt-8 rounded-[2rem] bg-white/5 p-6">
                      <div className="flex items-center justify-between text-sm font-bold text-white/70">
                        <span>Cab type</span>
                        <span>{selectedRide.name}</span>
                      </div>
                      <div className="mt-4 flex items-center justify-between text-sm font-bold text-white/70">
                        <span>Trip distance</span>
                        <span>{routeDistance} km</span>
                      </div>
                      <div className="mt-4 flex items-center justify-between text-sm font-bold text-white/70">
                        <span>Trip type</span>
                        <span className="capitalize">{searchParams.tripType}</span>
                      </div>
                      <div className="mt-6 border-t border-white/10 pt-6">
                        <div className="flex items-end justify-between gap-4">
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-200">
                              Payable Now
                            </p>
                            <p className="mt-2 text-4xl font-black">
                              {formatCurrency(selectedRide.totalPrice)}
                            </p>
                          </div>
                          <div className="rounded-2xl bg-emerald-400/15 px-4 py-2 text-[10px] font-black uppercase tracking-[0.24em] text-emerald-300">
                            Price Locked
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 rounded-[1.75rem] bg-amber-50 p-5 text-slate-900">
                      <p className="text-[10px] font-black uppercase tracking-[0.28em] text-amber-600">
                        After Booking
                      </p>
                      <div className="mt-4 space-y-3 text-sm font-medium text-slate-600">
                        <p>Billing page with customer details</p>
                        <p>Cab booking added to My Bookings</p>
                        <p>Invoice download after payment</p>
                        <p>SMS and email confirmation records</p>
                      </div>
                    </div>

                    <div className="mt-8 space-y-4">
                      <button
                        onClick={handleContinue}
                        className="flex w-full items-center justify-center gap-3 rounded-2xl bg-blue-600 px-6 py-5 text-lg font-black transition hover:bg-blue-500"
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

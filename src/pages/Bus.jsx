import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  Wifi,
  BatteryCharging,
  MapPin,
  Filter,
  Coffee,
  Tv,
  Armchair,
  Search,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { getBuses, getBusSeats } from "../services/busService";
import { formatCurrency } from "../utils/invoice";

function formatDuration(start, end) {
  const [startH, startM] = start.split(":").map(Number);
  const [endH, endM] = end.split(":").map(Number);
  let minutes = endH * 60 + endM - (startH * 60 + startM);
  if (minutes < 0) minutes += 24 * 60;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, "0")}h ${String(mins).padStart(2, "0")}m`;
}

export default function Bus() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [search, setSearch] = useState({ from: "Ooty", to: "Chennai", date: new Date().toISOString().slice(0, 10) });
  const [filters, setFilters] = useState({ ac: false, sleeper: false, rating: 0 });
  const [sortBy, setSortBy] = useState("price");
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedBusId, setExpandedBusId] = useState(null);

  const loadBuses = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getBuses({ from: search.from, to: search.to });
      setBuses(response);
    } catch (loadError) {
      setError(loadError.response?.data?.error || "Unable to load bus listings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBuses();
  }, []);

  const filteredBuses = useMemo(() => {
    return [...buses]
      .filter((bus) => {
        const acMatch = !filters.ac || bus.busType.toLowerCase().includes("a/c");
        const sleeperMatch = !filters.sleeper || bus.busType.toLowerCase().includes("sleeper");
        const ratingMatch = Number(bus.rating || 0) >= filters.rating;
        return acMatch && sleeperMatch && ratingMatch;
      })
      .sort((a, b) => {
        if (sortBy === "price") return a.price - b.price;
        if (sortBy === "rating") return Number(b.rating || 0) - Number(a.rating || 0);
        if (sortBy === "seats") return b.availableSeats - a.availableSeats;
        return 0;
      });
  }, [buses, filters, sortBy]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="grid gap-4 rounded-[2rem] bg-white p-3 shadow-2xl lg:grid-cols-4">
            <SearchInput label="From" value={search.from} color="text-blue-600" onChange={(value) => setSearch((current) => ({ ...current, from: value }))} />
            <SearchInput label="To" value={search.to} color="text-rose-600" onChange={(value) => setSearch((current) => ({ ...current, to: value }))} />
            <div className="flex items-center gap-4 px-6 py-3">
              <Calendar className="text-blue-600" size={20} />
              <div className="text-left">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Date</p>
                <input type="date" value={search.date} onChange={(e) => setSearch((current) => ({ ...current, date: e.target.value }))} className="font-bold text-gray-800 outline-none" />
              </div>
            </div>
            <button onClick={loadBuses} className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 py-4 font-black text-white transition-all hover:bg-blue-700 active:scale-95">
              <Search size={20} /> SEARCH
            </button>
          </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="sticky top-24 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="mb-6 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400">
              <Filter size={16} /> Filters
            </h3>
            <FilterCheckbox label="A/C Buses" checked={filters.ac} onChange={(checked) => setFilters((current) => ({ ...current, ac: checked }))} />
            <FilterCheckbox label="Sleeper Buses" checked={filters.sleeper} onChange={(checked) => setFilters((current) => ({ ...current, sleeper: checked }))} />
            <div className="my-6 h-px bg-gray-100" />
            <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-gray-400">Minimum Rating</label>
            <select value={filters.rating} onChange={(e) => setFilters((current) => ({ ...current, rating: Number(e.target.value) }))} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-bold text-slate-700 outline-none">
              <option value={0}>All ratings</option>
              <option value={4}>4.0 and above</option>
              <option value={4.5}>4.5 and above</option>
            </select>
          </div>
        </aside>

        <main className="space-y-6 lg:col-span-9">
          <div className="flex items-center justify-between px-4 text-sm font-bold text-slate-500">
            <p>{filteredBuses.length} buses found</p>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 outline-none">
              <option value="price">Cheapest</option>
              <option value="rating">Highest Rated</option>
              <option value="seats">Most Seats</option>
            </select>
          </div>

          {loading ? (
            Array.from({ length: 3 }).map((_, index) => <div key={index} className="h-52 animate-pulse rounded-[2.5rem] bg-white" />)
          ) : error ? (
            <div className="rounded-[2.5rem] border border-rose-100 bg-white p-10 text-center">
              <h3 className="mb-2 text-xl font-black text-slate-900">Unable to load buses</h3>
              <p className="text-slate-500">{error}</p>
            </div>
          ) : filteredBuses.length === 0 ? (
            <div className="rounded-[2.5rem] border border-slate-100 bg-white p-10 text-center">
              <h3 className="mb-2 text-xl font-black text-slate-900">No buses found</h3>
              <p className="text-slate-500">Try changing route, date, or filters.</p>
            </div>
          ) : (
            filteredBuses.map((bus, index) => (
              <motion.div
                key={bus.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`group relative overflow-hidden rounded-3xl bg-white shadow-lg ring-1 transition-all duration-300 hover:shadow-2xl ${
                  expandedBusId === bus.id
                    ? "ring-[#0EA5E9] shadow-2xl shadow-[#0EA5E9]/20"
                    : "ring-slate-200/50 hover:ring-slate-300/50"
                }`}
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={bus.image || "https://images.unsplash.com/photo-1570125909232-eb263c188f7e"}
                    alt={bus.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-black text-white">{bus.name}</h2>
                        <p className="text-sm text-white/90">{bus.busType}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-black text-white drop-shadow-lg">
                          {formatCurrency(bus.price)}
                        </div>
                        <div className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-1 text-xs font-bold text-white backdrop-blur-sm">
                          <Star size={12} fill="white" />
                          {bus.rating}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <div className="mb-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#6366F1] px-3 py-1 text-xs font-black text-white">
                      {bus.busType.toUpperCase()}
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                      {bus.availableSeats} seats left
                    </span>
                  </div>

                  <div className="mb-6 flex items-center justify-between">
                    <div className="text-center">
                      <div className="text-lg font-black text-slate-800">{bus.departureTime}</div>
                      <div className="text-xs font-bold uppercase tracking-widest text-slate-500">{bus.from}</div>
                    </div>

                    <div className="flex-1 px-4">
                      <div className="relative">
                        <div className="h-0.5 w-full bg-gradient-to-r from-slate-200 to-slate-300"></div>
                        <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-400"></div>
                      </div>
                      <div className="mt-2 text-center text-xs font-black uppercase tracking-widest text-slate-400">
                        {formatDuration(bus.departureTime, bus.arrivalTime)}
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-lg font-black text-slate-800">{bus.arrivalTime}</div>
                      <div className="text-xs font-bold uppercase tracking-widest text-slate-500">{bus.to}</div>
                    </div>
                  </div>

                  <div className="mb-6 flex items-center justify-center gap-3">
                    {(bus.amenities || []).slice(0, 4).map((amenity) => (
                      <div key={amenity} className="flex items-center gap-1 rounded-full bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600">
                        <AmenityIcon type={amenity} />
                        <span className="capitalize">{amenity}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => setExpandedBusId((current) => current === bus.id ? null : bus.id)}
                    className={`w-full rounded-2xl py-4 text-sm font-black uppercase tracking-widest transition-all ${
                      expandedBusId === bus.id
                        ? 'bg-gradient-to-r from-slate-800 to-slate-900 text-white shadow-lg'
                        : 'bg-gradient-to-r from-[#0EA5E9] to-[#6366F1] text-white shadow-lg hover:shadow-xl hover:scale-105'
                    }`}
                  >
                    {expandedBusId === bus.id ? "Close Selection" : "Select Seats"}
                  </button>
                </div>

                <AnimatePresence>
                  {expandedBusId === bus.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-slate-100 bg-slate-50/50"
                    >
                      <SeatSelector bus={bus} searchDate={search.date} isAuthenticated={isAuthenticated} onRequireAuth={() => navigate("/login")} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))
          )}
        </main>
      </div>
    </div>
  );
}

function SeatSelector({ bus, searchDate, isAuthenticated, onRequireAuth }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("seats");
  const [selectedDeck, setSelectedDeck] = useState("Lower");
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [boarding, setBoarding] = useState(bus.boardingPoints[0]);
  const [dropping, setDropping] = useState(bus.droppingPoints[0]);
  const [passenger, setPassenger] = useState({ name: "", phone: "" });
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let isMounted = true;

    const loadSeats = async () => {
      setLoading(true);
      try {
        const response = await getBusSeats(bus.id);
        if (isMounted) {
          setSeats(response);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadSeats();
    return () => {
      isMounted = false;
    };
  }, [bus.id]);

  const toggleSeat = (seat) => {
    if (seat.status === "Booked") return;
    setSelectedSeats((current) =>
      current.find((entry) => entry.id === seat.id)
        ? current.filter((entry) => entry.id !== seat.id)
        : [...current, seat],
    );
  };

  const total = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

  const handleBookBus = async () => {
    if (!isAuthenticated) {
      toast.info("Please sign in to continue with bus booking.");
      onRequireAuth();
      return;
    }

    if (!passenger.name || !passenger.phone || selectedSeats.length === 0) {
      toast.error("Select seats and fill passenger details.");
      return;
    }

    navigate("/billing", {
      state: {
        type: "Bus",
        busId: bus.id,
        title: `${bus.from} to ${bus.to}`,
        location: `${bus.from} - ${bus.to}`,
        travelDate: `${searchDate}T${bus.departureTime}:00`,
        travelDateLabel: `${searchDate} - ${bus.departureTime}`,
        seatIds: selectedSeats.map((seat) => seat.id),
        travelers: selectedSeats.length,
        totalAmount: total,
        travelerName: passenger.name,
        travelerPhone: passenger.phone,
        boardingPoint: boarding?.name,
        droppingPoint: dropping?.name,
      },
    });
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/50 bg-white shadow-lg">
      <div className="flex border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
        {["seats", "boarding", "policy"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 border-b-2 px-6 py-4 text-xs font-black uppercase tracking-widest transition-all ${
              activeTab === tab
                ? "border-[#0EA5E9] bg-white text-[#0EA5E9]"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12">
        <div className="p-8 lg:col-span-8">
          {activeTab === "seats" && (
            <div className="space-y-8">
              <div className="flex justify-center">
                <div className="inline-flex rounded-2xl bg-slate-100 p-1">
                  {["Lower", "Upper"].map((deck) => (
                    <button
                      key={deck}
                      onClick={() => setSelectedDeck(deck)}
                      className={`rounded-xl px-6 py-3 text-sm font-black transition-all ${
                        selectedDeck === deck
                          ? "bg-white text-[#0EA5E9] shadow-lg"
                          : "text-slate-600 hover:text-slate-800"
                      }`}
                    >
                      {deck} Deck
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-8 md:flex-row">
                <div className="flex-1">
                  {loading ? (
                    <div className="mx-auto h-80 w-80 animate-pulse rounded-3xl border-4 border-slate-200 bg-white p-8" />
                  ) : (
                    <div className="mx-auto max-w-md rounded-3xl border-4 border-slate-200 bg-gradient-to-br from-white to-slate-50 p-8 shadow-inner">
                      <div className="mb-6 text-center">
                        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600">
                          <div className="h-2 w-2 rounded-full bg-green-500"></div>
                          Driver
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-3">
                        {seats.filter((seat) => seat.deck === selectedDeck).map((seat) => (
                          <motion.button
                            key={seat.id}
                            whileHover={{ scale: seat.status === "Booked" ? 1 : 1.05 }}
                            whileTap={{ scale: seat.status === "Booked" ? 1 : 0.95 }}
                            onClick={() => toggleSeat(seat)}
                            className={`relative flex h-12 items-center justify-center rounded-xl border-2 transition-all duration-200 ${
                              seat.status === "Booked"
                                ? "cursor-not-allowed border-red-200 bg-red-50"
                                : seat.status === "Female"
                                ? "border-pink-300 bg-pink-50 text-pink-600 hover:border-pink-400"
                                : selectedSeats.find((entry) => entry.id === seat.id)
                                ? "border-[#0EA5E9] bg-gradient-to-r from-[#0EA5E9] to-[#6366F1] text-white shadow-lg"
                                : "border-slate-300 bg-white text-slate-600 hover:border-[#0EA5E9]/50 hover:shadow-md"
                            }`}
                          >
                            {seat.type === "Sleeper" ? (
                              <span className="text-xs font-black">{seat.seatNumber}</span>
                            ) : (
                              <Armchair size={16} />
                            )}
                            {seat.status === "Booked" && (
                              <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-red-500/20">
                                <div className="h-1 w-4 rounded-full bg-red-500"></div>
                              </div>
                            )}
                          </motion.button>
                        ))}
                      </div>

                      <div className="mt-6 flex items-center justify-center gap-6 text-xs">
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-4 rounded border-2 border-slate-300 bg-white"></div>
                          <span className="font-bold text-slate-600">Available</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-4 rounded border-2 border-[#0EA5E9] bg-gradient-to-r from-[#0EA5E9] to-[#6366F1]"></div>
                          <span className="font-bold text-slate-600">Selected</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-4 rounded border-2 border-red-300 bg-red-50">
                            <div className="h-1 w-2 rounded-full bg-red-500 mx-auto mt-1.5"></div>
                          </div>
                          <span className="font-bold text-slate-600">Booked</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="w-full space-y-6 md:w-80">
                  <PointPicker title="Boarding" list={bus.boardingPoints} value={boarding} onChange={setBoarding} />
                  <PointPicker title="Dropping" list={bus.droppingPoints} value={dropping} onChange={setDropping} />
                </div>
              </div>
            </div>
          )}

          {activeTab === "boarding" && (
            <div className="grid gap-8 md:grid-cols-2">
              <PointPicker title="Boarding" list={bus.boardingPoints} value={boarding} onChange={setBoarding} />
              <PointPicker title="Dropping" list={bus.droppingPoints} value={dropping} onChange={setDropping} />
            </div>
          )}

          {activeTab === "policy" && (
            <div className="space-y-4 rounded-2xl bg-gradient-to-r from-slate-50 to-blue-50/30 p-6">
              <PolicyItem title="Cancellation" description="Free cancellation up to 12 hours before departure." />
              <PolicyItem title="Boarding" description="Carry a valid government ID and reach the pickup point 15 minutes early." />
              <PolicyItem title="Luggage" description="One cabin bag and one medium bag are included in the fare." />
            </div>
          )}
        </div>

        <div className="border-l border-slate-100 bg-gradient-to-b from-slate-50 to-white p-8 lg:col-span-4">
          <h3 className="mb-6 text-sm font-black uppercase tracking-widest text-slate-600">Trip Summary</h3>

          {selectedSeats.length > 0 ? (
            <div className="flex h-full flex-col">
              <div className="space-y-3">
                {selectedSeats.map((seat) => (
                  <motion.div
                    key={seat.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between rounded-xl bg-white p-3 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0EA5E9]/10">
                        <Armchair size={16} className="text-[#0EA5E9]" />
                      </div>
                      <span className="text-sm font-black text-slate-800">Seat {seat.seatNumber}</span>
                    </div>
                    <span className="text-sm font-black text-slate-600">{formatCurrency(seat.price)}</span>
                  </motion.div>
                ))}
              </div>

              <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <input
                  value={passenger.name}
                  onChange={(e) => setPassenger((current) => ({ ...current, name: e.target.value }))}
                  placeholder="Passenger name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800 outline-none transition-all focus:border-[#0EA5E9] focus:bg-white focus:ring-2 focus:ring-[#0EA5E9]/20"
                />
                <input
                  value={passenger.phone}
                  onChange={(e) => setPassenger((current) => ({ ...current, phone: e.target.value }))}
                  placeholder="Phone number"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800 outline-none transition-all focus:border-[#0EA5E9] focus:bg-white focus:ring-2 focus:ring-[#0EA5E9]/20"
                />
              </div>

              <div className="mt-auto border-t border-dashed border-slate-300 pt-6">
                <div className="flex items-center justify-between text-2xl font-black text-[#0EA5E9]">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <button
                  onClick={handleBookBus}
                  className="mt-6 w-full rounded-2xl bg-gradient-to-r from-[#F59E0B] to-[#F59E0B]/80 py-4 text-lg font-black uppercase tracking-widest text-white shadow-lg shadow-orange-200 transition-all hover:scale-105 hover:shadow-xl"
                >
                  Continue to Booking
                </button>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-slate-400">
              <div className="mb-4 rounded-full bg-slate-100 p-6">
                <Armchair size={48} />
              </div>
              <p className="text-sm font-black uppercase tracking-widest">Select Your Seats</p>
              <p className="mt-2 text-center text-xs text-slate-500">Choose your preferred seats from the layout above</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SearchInput({ label, value, color, onChange }) {
  return (
    <div className="flex items-center gap-4 px-6 py-3">
      <MapPin className={color} size={20} />
      <div className="text-left">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{label}</p>
        <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full font-bold text-gray-800 outline-none" />
      </div>
    </div>
  );
}

function StopBlock({ time, city }) {
  return (
    <div className="text-center">
      <p className="text-xl font-black text-slate-800">{time}</p>
      <p className="text-xs font-bold uppercase text-slate-400">{city}</p>
    </div>
  );
}

function PointPicker({ title, list, value, onChange }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h4 className="mb-4 text-sm font-black uppercase tracking-widest text-slate-600">{title} Point</h4>
      <div className="space-y-4">
        {list.map((point, index) => (
          <motion.div
            key={point.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => onChange(point)}
            className={`group relative flex cursor-pointer items-start gap-4 rounded-xl p-4 transition-all ${
              value.id === point.id
                ? "bg-gradient-to-r from-[#0EA5E9]/10 to-[#6366F1]/10 ring-2 ring-[#0EA5E9]/20"
                : "hover:bg-slate-50"
            }`}
          >
            <div className={`relative flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all ${
              value.id === point.id
                ? "border-[#0EA5E9] bg-[#0EA5E9]"
                : "border-slate-300 group-hover:border-[#0EA5E9]/50"
            }`}>
              <div className={`h-2 w-2 rounded-full transition-all ${
                value.id === point.id ? "bg-white" : "bg-transparent"
              }`} />
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className={`text-sm font-black transition-colors ${
                  value.id === point.id ? "text-[#0EA5E9]" : "text-slate-800"
                }`}>
                  {point.time}
                </p>
                {index < list.length - 1 && (
                  <div className="hidden md:block h-8 w-px bg-slate-200"></div>
                )}
              </div>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-500">{point.name}</p>
              {point.landmark && (
                <p className="mt-1 text-xs text-slate-400">{point.landmark}</p>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function AmenityIcon({ type }) {
  const icons = {
    wifi: <Wifi size={14} />,
    plug: <BatteryCharging size={14} />,
    water: <Coffee size={14} />,
    tv: <Tv size={14} />,
  };
  return <div className="rounded-lg bg-slate-50 p-1.5 text-slate-400 transition-colors hover:text-blue-600">{icons[type]}</div>;
}

function FilterCheckbox({ label, checked, onChange }) {
  return (
    <label className="group mb-3 flex cursor-pointer items-center gap-3">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600" />
      <span className="text-xs font-bold text-slate-600 transition-colors group-hover:text-blue-600">{label}</span>
    </label>
  );
}

function PolicyItem({ title, description }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="mb-1 text-sm font-black text-slate-900">{title}</p>
      <p className="text-sm text-slate-500">{description}</p>
    </div>
  );
}

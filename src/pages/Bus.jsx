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
      <div className="relative overflow-hidden bg-slate-900 px-6 pb-24 pt-12">
        <div className="absolute right-0 top-0 -mr-48 -mt-48 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="relative z-10 mx-auto max-w-6xl">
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
      </div>

      <div className="relative z-20 mx-auto -mt-10 grid max-w-6xl gap-8 px-6 lg:grid-cols-12">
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
            filteredBuses.map((bus) => (
              <motion.div key={bus.id} layout className={`overflow-hidden rounded-[2.5rem] border bg-white transition-all duration-300 ${expandedBusId === bus.id ? "border-transparent ring-2 ring-blue-600 shadow-2xl" : "border-gray-200 hover:shadow-lg"}`}>
                <div className="p-8">
                  <div className="flex flex-col gap-8 md:flex-row md:justify-between">
                    <div className="md:w-1/4">
                      <h2 className="text-xl font-black text-slate-800">{bus.name}</h2>
                      <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-slate-400">{bus.busType}</p>
                      <div className="mt-4 flex gap-2">
                        {(bus.amenities || []).map((amenity) => <AmenityIcon key={amenity} type={amenity} />)}
                      </div>
                    </div>

                    <div className="flex flex-1 items-center justify-between border-x border-gray-50 px-6">
                      <StopBlock time={bus.departureTime} city={bus.from} />
                      <div className="flex flex-1 flex-col items-center px-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">{formatDuration(bus.departureTime, bus.arrivalTime)}</p>
                        <div className="relative my-2 h-[2px] w-full bg-slate-100">
                          <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-200" />
                        </div>
                      </div>
                      <StopBlock time={bus.arrivalTime} city={bus.to} />
                    </div>

                    <div className="flex flex-col items-end justify-center md:w-1/4">
                      <div className="mb-2 flex items-center gap-1 rounded-lg bg-green-600 px-2 py-0.5 text-xs font-bold text-white">
                        <Star size={12} fill="white" /> {bus.rating}
                      </div>
                      <p className="text-sm font-bold text-slate-400">{bus.availableSeats} seats left</p>
                      <p className="text-2xl font-black text-slate-800">{formatCurrency(bus.price)}</p>
                      <button onClick={() => setExpandedBusId((current) => current === bus.id ? null : bus.id)} className={`mt-4 w-full rounded-2xl py-3 text-sm font-black transition-all ${expandedBusId === bus.id ? "bg-slate-900 text-white" : "bg-blue-600 text-white shadow-lg shadow-blue-100 hover:bg-blue-700"}`}>
                        {expandedBusId === bus.id ? "Close Selection" : "Select Seats"}
                      </button>
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {expandedBusId === bus.id && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-gray-100 bg-slate-50 p-8">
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
    <div className="overflow-hidden rounded-[2rem] border border-gray-100 bg-white shadow-sm">
      <div className="flex border-b bg-gray-50/50">
        {["seats", "boarding", "policy"].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`border-b-2 px-8 py-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all ${activeTab === tab ? "border-blue-600 bg-white text-blue-600" : "border-transparent text-gray-400"}`}>
            {tab}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12">
        <div className="p-8 lg:col-span-8">
          {activeTab === "seats" && (
            <div className="flex flex-col gap-12 md:flex-row">
              <div className="flex-1">
                <div className="mx-auto mb-8 flex w-fit justify-center rounded-xl bg-gray-100 p-1">
                  {["Lower", "Upper"].map((deck) => (
                    <button key={deck} onClick={() => setSelectedDeck(deck)} className={`rounded-lg px-6 py-2 text-xs font-bold transition ${selectedDeck === deck ? "bg-white text-blue-600 shadow" : "text-gray-500"}`}>
                      {deck} Deck
                    </button>
                  ))}
                </div>

                {loading ? (
                  <div className="mx-auto h-72 max-w-[260px] animate-pulse rounded-[2.5rem] border-4 border-gray-200 bg-white p-8" />
                ) : (
                  <div className="mx-auto max-w-[260px] rounded-[2.5rem] border-4 border-gray-200 bg-white p-8">
                    <div className="grid grid-cols-4 gap-4">
                      {seats.filter((seat) => seat.deck === selectedDeck).map((seat) => (
                        <button key={seat.id} onClick={() => toggleSeat(seat)} className={`relative flex h-12 items-center justify-center rounded-lg border-2 transition-all ${seat.status === "Booked" ? "cursor-not-allowed border-gray-200 bg-gray-200" : seat.status === "Female" ? "border-pink-200 bg-pink-50 text-pink-500" : selectedSeats.find((entry) => entry.id === seat.id) ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 bg-white text-gray-500 hover:border-blue-400"}`}>
                          {seat.type === "Sleeper" ? <span className="text-[10px] font-bold">{seat.seatNumber}</span> : <Armchair size={16} />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="w-full space-y-8 md:w-64">
                <PointPicker title="Boarding" list={bus.boardingPoints} value={boarding} onChange={setBoarding} />
                <PointPicker title="Dropping" list={bus.droppingPoints} value={dropping} onChange={setDropping} />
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
            <div className="space-y-4 rounded-2xl bg-slate-50 p-6">
              <PolicyItem title="Cancellation" description="Free cancellation up to 12 hours before departure." />
              <PolicyItem title="Boarding" description="Carry a valid government ID and reach the pickup point 15 minutes early." />
              <PolicyItem title="Luggage" description="One cabin bag and one medium bag are included in the fare." />
            </div>
          )}
        </div>

        <div className="border-l border-gray-100 bg-slate-50 p-8 lg:col-span-4">
          <h3 className="mb-6 text-xs font-black uppercase tracking-widest text-gray-400">Trip Summary</h3>

          {selectedSeats.length > 0 ? (
            <div className="flex h-full flex-col">
              <div className="space-y-3">
                {selectedSeats.map((seat) => (
                  <div key={seat.id} className="flex justify-between text-sm font-bold text-slate-700">
                    <span>Seat {seat.seatNumber}</span>
                    <span>{formatCurrency(seat.price)}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
                <input value={passenger.name} onChange={(e) => setPassenger((current) => ({ ...current, name: e.target.value }))} placeholder="Passenger name" className="w-full rounded-xl border border-slate-200 px-4 py-3 font-bold text-slate-800 outline-none" />
                <input value={passenger.phone} onChange={(e) => setPassenger((current) => ({ ...current, phone: e.target.value }))} placeholder="Phone number" className="w-full rounded-xl border border-slate-200 px-4 py-3 font-bold text-slate-800 outline-none" />
              </div>

              <div className="mt-auto border-t border-dashed border-gray-300 pt-6">
                <div className="flex items-center justify-between text-2xl font-black text-blue-600">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <button onClick={handleBookBus} className="mt-6 w-full rounded-2xl bg-[#ef6614] py-4 text-lg font-black uppercase tracking-widest text-white shadow-xl shadow-orange-200 transition-all hover:bg-[#d45a12]">
                  Continue
                </button>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-gray-300 opacity-60">
              <Armchair size={64} className="mb-4" />
              <p className="text-xs font-bold uppercase tracking-widest">Select a seat</p>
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
    <div>
      <h4 className="mb-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{title} Point</h4>
      <div className="space-y-4">
        {list.map((point) => (
          <div key={point.id} onClick={() => onChange(point)} className="group flex cursor-pointer items-start gap-3">
            <div className={`mt-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 transition-all ${value.id === point.id ? "border-blue-600 bg-blue-600" : "border-gray-300"}`}>
              <div className="h-1.5 w-1.5 rounded-full bg-white" />
            </div>
            <div>
              <p className={`text-xs font-black leading-none ${value.id === point.id ? "text-blue-600" : "text-gray-700"}`}>{point.time}</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">{point.name}</p>
            </div>
          </div>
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

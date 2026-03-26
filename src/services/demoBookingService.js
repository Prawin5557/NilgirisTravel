import { demoAdventures, demoCabOptions, demoPackages } from "./demoTravelData";

// Storage Keys
const PROPERTIES_KEY = "nilgiris_demo_properties";
const ALL_BOOKINGS_KEY = "nilgiris_demo_all_bookings";
const BUS_SEATS_KEY = "nilgiris_demo_bus_seats";

/**
 * Nilgiris Travel - Unified Demo Logic
 * This file simulates a backend database using LocalStorage.
 * It ensures all booking types (Bus, Cab, Hotel) return identical record formats.
 */

const demoBuses = [
  { id: 201, name: "SRS Travels", from: "Ooty", to: "Chennai", departureTime: "21:00", arrivalTime: "06:30", price: 1200 },
  { id: 202, name: "Orange Travels", from: "Ooty", to: "Chennai", departureTime: "20:30", arrivalTime: "05:00", price: 1450 },
  { id: 203, name: "KPN Travels", from: "Ooty", to: "Bangalore", departureTime: "22:15", arrivalTime: "07:45", price: 950 },
];

// --- CORE UTILITIES ---

const delay = (ms = 800) => new Promise(res => setTimeout(res, ms));

function read(key, seed) {
  const raw = localStorage.getItem(key);
  if (!raw) {
    localStorage.setItem(key, JSON.stringify(seed));
    return seed;
  }
  try { return JSON.parse(raw); } catch { return seed; }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function createId(prefix) {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
}

const getPolicy = (type) => ({
  Hotel: { summary: "Free cancellation until 48h before check-in.", points: ["Full refund if cancelled 48h prior", "No-show is non-refundable"] },
  Bus: { summary: "Cancellations allowed 12h before departure.", points: ["10% fee if cancelled 24h prior", "Govt ID required for boarding"] },
  Cab: { summary: "Flexible rescheduling up to 6h before.", points: ["Tolls & Parking extra", "Driver details shared 2h before"] },
  Package: { summary: "72h cancellation window applies.", points: ["Itinerary is fixed", "Includes guide & insurance"] },
  Adventure: { summary: "Weather-dependent rescheduling.", points: ["Safety gear included", "Health declaration mandatory"] }
})[type] || { summary: "Standard terms apply.", points: ["Contact support for changes"] };

// --- RECORD GENERATOR ---

function generateUnifiedRecord(payload) {
  const now = new Date().toISOString();
  const amount = Number(payload.totalAmount || payload.finalTotal || 0);
  
  return {
    id: createId("BK"),
    bookingCode: `NT-${Math.floor(100000 + Math.random() * 900000)}`,
    status: "Confirmed",
    paymentStatus: "Paid",
    createdAt: now,
    ...payload, // Spread incoming data (type, title, location, travelDate, etc.)
    policy: getPolicy(payload.type),
    notifications: [
      { id: createId("N"), channel: "Email", recipient: payload.travelerEmail, status: "Sent", time: now },
      { id: createId("N"), channel: "SMS", recipient: payload.travelerPhone, status: "Sent", time: now }
    ],
    updates: [
      { id: createId("U"), title: "Booking Created", description: "Your reservation is confirmed.", time: now }
    ]
  };
}

// --- EXPORTED ACTIONS ---

/**
 * Creates a new booking in the Demo Database
 * Wired to: Booking.jsx (Final Confirm Button)
 */
export async function demoCreateUnifiedBooking(payload) {
  await delay(1200); // Simulate network lag
  
  const bookings = read(ALL_BOOKINGS_KEY, []);
  
  // Create a record that works for ALL types
  const newBooking = generateUnifiedRecord(payload);
  
  // Bus-Specific Seat Management Logic
  if (payload.type === "Bus" && payload.busId) {
    const seatStore = read(BUS_SEATS_KEY, {});
    const busSeats = seatStore[payload.busId] || [];
    
    // Mark seats as booked
    seatStore[payload.busId] = busSeats.map(s => 
      payload.seatIds?.includes(s.seatNumber) ? { ...s, status: "Booked" } : s
    );
    write(BUS_SEATS_KEY, seatStore);
  }

  bookings.unshift(newBooking);
  write(ALL_BOOKINGS_KEY, bookings);
  
  return newBooking;
}

/**
 * Retrieves all bookings for the logged-in user
 * Wired to: MyBookings.jsx
 */
export async function demoGetUnifiedUserBookings() {
  await delay(500);
  return read(ALL_BOOKINGS_KEY, []);
}

/**
 * Cancels a booking and releases inventory
 * Wired to: MyBookings.jsx (Cancel Button)
 */
export async function demoCancelUnifiedBooking(bookingId) {
  await delay(1000);
  const bookings = read(ALL_BOOKINGS_KEY, []);
  const index = bookings.findIndex(b => b.id === bookingId || b.bookingCode === bookingId);
  
  if (index === -1) throw new Error("Booking not found");

  const target = bookings[index];

  // Revert Bus Seats if applicable
  if (target.type === "Bus" && target.busId) {
    const seatStore = read(BUS_SEATS_KEY, {});
    const busSeats = seatStore[target.busId] || [];
    seatStore[target.busId] = busSeats.map(s => 
      target.seatIds?.includes(s.seatNumber) ? { ...s, status: "Available" } : s
    );
    write(BUS_SEATS_KEY, seatStore);
  }

  // Update Status
  bookings[index] = { 
    ...target, 
    status: "Cancelled",
    updates: [
      { id: createId("U"), title: "Booking Cancelled", description: "Your refund is being processed.", time: new Date().toISOString() },
      ...target.updates
    ]
  };

  write(ALL_BOOKINGS_KEY, bookings);
  return bookings[index];
}

/**
 * Generates Admin Statistics
 * Wired to: AdminDashboard.jsx
 */
export async function demoGetUnifiedBookingStats() {
  const bookings = read(ALL_BOOKINGS_KEY, []);
  
  const revenue = bookings
    .filter(b => b.status === "Confirmed")
    .reduce((sum, b) => sum + (Number(b.finalAmount) || Number(b.totalAmount) || 0), 0);

  return {
    totalBookings: bookings.length,
    totalRevenue: revenue,
    activeTrips: bookings.filter(b => b.status === "Confirmed").length,
    cancelledTrips: bookings.filter(b => b.status === "Cancelled").length,
    recentBookings: bookings.slice(0, 5)
  };
}

/**
 * Utility to get Bus Seats with fallbacks
 */
export async function demoGetBusSeats(busId) {
  const store = read(BUS_SEATS_KEY, {});
  if (!store[busId]) {
    // Initialize 40 seats if bus is new
    const newSeats = Array.from({ length: 40 }, (_, i) => ({
      id: i + 1,
      seatNumber: `${i + 1}`,
      status: Math.random() > 0.8 ? "Booked" : "Available",
      price: 1200
    }));
    store[busId] = newSeats;
    write(BUS_SEATS_KEY, store);
  }
  return store[busId];
}
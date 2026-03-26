import { normalizeUser } from "./userNormalizer";
import { demoAdventures, demoCabOptions, demoPackages } from "./demoTravelData";

/**
 * Nilgiris Travel - Master Virtual Database Service
 * FIXED: Restored all missing exports for properties and bus bookings.
 */

export const isDemoMode = true; 

// --- STORAGE KEYS ---
const USERS_KEY = "nt_demo_users";
const PROPERTIES_KEY = "nt_demo_properties";
const ALL_BOOKINGS_KEY = "nt_demo_all_bookings";
const BUS_SEATS_KEY = "nt_demo_bus_seats";

// --- SEED DATA ENGINE ---
const demoHotels = [
  { id: 101, title: "Sterling Ooty Fern Hill", location: "Fern Hill, Ooty", price: 5500, type: "hotel", status: "Active", image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200", isFeatured: true },
  { id: 102, title: "Accord Highland", location: "Doddabetta Junction, Ooty", price: 7200, type: "hotel", status: "Active", image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200", isFeatured: true },
  { id: 103, title: "The Tea Bungalow", location: "Coonoor", price: 4800, type: "hotel", status: "Active", image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?q=80&w=1200", isFeatured: false }
];

const mappedCabs = demoCabOptions.map(cab => ({ ...cab, title: cab.name, type: "transit", location: "Nilgiris Region", status: "Active" }));
const mappedPackages = demoPackages.map(pkg => ({ ...pkg, type: "package", status: "Active" }));

const MASTER_INVENTORY = [...demoHotels, ...mappedCabs, ...mappedPackages];

const demoBookings = [
  { id: "BK-9901", title: "Swift Dzire Rental", bookingCode: "NT-CAB-01", finalAmount: 2800, status: "Completed" },
  { id: "BK-9902", title: "Sterling Ooty Stay", bookingCode: "NT-HTL-05", finalAmount: 11000, status: "Confirmed" }
];

// --- DATABASE CORE ---
const db = {
  read: (key, seed = []) => {
    const raw = localStorage.getItem(key);
    if (!raw || JSON.parse(raw).length === 0) {
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    try { return JSON.parse(raw); } catch (e) { return seed; }
  },
  write: (key, value) => localStorage.setItem(key, JSON.stringify(value))
};

const delay = (ms = 400) => new Promise(res => setTimeout(res, ms));

// --- 1. AUTHENTICATION EXPORTS ---
export async function demoLogin(payload) {
  await delay(600);
  const users = db.read(USERS_KEY);
  const user = users.find(u => u.email.toLowerCase() === payload.email.toLowerCase());
  if (!user || user.password !== payload.password) throw { response: { status: 401 } };
  return { data: { token: "demo-jwt", user: normalizeUser(user) } };
}

export async function demoRegister(payload) {
  await delay(800);
  const users = db.read(USERS_KEY);
  const newUser = { id: Date.now(), ...payload, roles: ["user"], status: "Active" };
  users.push(newUser);
  db.write(USERS_KEY, users);
  return { data: { token: "demo-jwt", user: normalizeUser(newUser) } };
}

// --- 2. PROPERTY MANAGEMENT EXPORTS (RESTORED) ---
export async function demoGetProperties() {
  return db.read(PROPERTIES_KEY, MASTER_INVENTORY);
}

export async function demoGetFeaturedProperties() {
  const props = db.read(PROPERTIES_KEY, MASTER_INVENTORY);
  return props.filter(p => p.isFeatured).slice(0, 6);
}

export async function demoGetPropertyById(id) {
  const props = db.read(PROPERTIES_KEY, MASTER_INVENTORY);
  return props.find(p => p.id === Number(id));
}

export async function demoCreateProperty(payload) {
  await delay(1000);
  const props = db.read(PROPERTIES_KEY, MASTER_INVENTORY);
  const newProp = { id: Date.now(), ...payload, status: "Active", type: "hotel" };
  props.unshift(newProp);
  db.write(PROPERTIES_KEY, props);
  return newProp;
}

export async function demoDeleteProperty(id) {
  const props = db.read(PROPERTIES_KEY, MASTER_INVENTORY);
  const filtered = props.filter(p => p.id !== Number(id));
  db.write(PROPERTIES_KEY, filtered);
  return { success: true };
}

// --- 3. BUS & TRAVEL EXPORTS (RESTORED) ---
export async function demoGetBuses() {
  return [
    { id: 201, name: "SRS Travels", from: "Ooty", to: "Chennai", price: 1200, busType: "AC Sleeper" },
    { id: 202, name: "Orange Travels", from: "Ooty", to: "Chennai", price: 1450, busType: "Scania" }
  ];
}

export async function demoGetBusSeats(busId) {
  return Array.from({ length: 36 }, (_, i) => ({ id: i + 1, seatNumber: `${i+1}A`, status: "Available", price: 1200 }));
}

export async function demoBookBus(payload) {
  return { bookingId: `BUS-${Date.now()}`, ...payload };
}

// --- 4. ADMIN EXPORTS ---
export async function demoGetAdminUsers() {
  return db.read(USERS_KEY).map(normalizeUser);
}

export async function demoUpdateAdminUserStatus(id, status) {
  const users = db.read(USERS_KEY);
  const idx = users.findIndex(u => u.id === Number(id));
  if (idx !== -1) { users[idx].status = status; db.write(USERS_KEY, users); return users[idx]; }
}

export async function demoGetAdminBookings() {
  return db.read(ALL_BOOKINGS_KEY, demoBookings);
}

export async function demoGetAdminProperties() {
  return db.read(PROPERTIES_KEY, MASTER_INVENTORY);
}

export async function demoGetAdminStats() {
  const users = db.read(USERS_KEY);
  const bookings = db.read(ALL_BOOKINGS_KEY, demoBookings);
  const props = db.read(PROPERTIES_KEY, MASTER_INVENTORY);
  return {
    totalUsers: users.length,
    totalBookings: bookings.length,
    totalProperties: props.length,
    totalRevenue: bookings.reduce((sum, b) => sum + (Number(b.finalAmount) || 0), 0)
  };
}

export async function demoCancelUnifiedBooking(id) {
  const bookings = db.read(ALL_BOOKINGS_KEY, demoBookings);
  const idx = bookings.findIndex(b => b.id === id);
  if (idx !== -1) { bookings[idx].status = "Cancelled"; db.write(ALL_BOOKINGS_KEY, bookings); return bookings[idx]; }
}
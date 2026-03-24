import { normalizeUser } from "./userNormalizer";

export const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE !== "false";

const USERS_KEY = "nilgiris_demo_users";
const PROPERTIES_KEY = "nilgiris_demo_properties";
const BOOKINGS_KEY = "nilgiris_demo_bookings";
const BUS_BOOKINGS_KEY = "nilgiris_demo_bus_bookings";
const BUS_SEATS_KEY = "nilgiris_demo_bus_seats";

const seededUsers = [
  {
    id: 1,
    name: "Admin User",
    email: "admin@gmail.com",
    phone: "9876543210",
    password: "admin123",
    accountType: "Business",
    roles: ["admin"],
    status: "Active",
    createdAt: "2026-03-24T00:00:00.000Z",
  },
  {
    id: 2,
    name: "Partner Host",
    email: "partner@nilgiris.com",
    phone: "9876500000",
    password: "partner123",
    accountType: "Business",
    roles: ["partner"],
    status: "Active",
    createdAt: "2026-03-24T00:00:00.000Z",
  },
  {
    id: 3,
    name: "Traveler Guest",
    email: "user@nilgiris.com",
    phone: "9876511111",
    password: "user123",
    accountType: "Customer",
    roles: ["user"],
    status: "Active",
    createdAt: "2026-03-24T00:00:00.000Z",
  },
  {
    id: 4,
    name: "Rajesh Kumar",
    email: "rajesh.kumar@gmail.com",
    phone: "9876543211",
    password: "password123",
    accountType: "Customer",
    roles: ["user"],
    status: "Active",
    createdAt: "2026-03-20T00:00:00.000Z",
  },
  {
    id: 5,
    name: "Priya Singh",
    email: "priya.singh@gmail.com",
    phone: "9876543212",
    password: "password123",
    accountType: "Customer",
    roles: ["user"],
    status: "Active",
    createdAt: "2026-03-19T00:00:00.000Z",
  },
  {
    id: 6,
    name: "Amit Patel",
    email: "amit.patel@business.com",
    phone: "9876543213",
    password: "password123",
    accountType: "Business",
    roles: ["partner"],
    status: "Active",
    createdAt: "2026-03-18T00:00:00.000Z",
  },
  {
    id: 7,
    name: "Deepak Gupta",
    email: "deepak.gupta@business.com",
    phone: "9876543214",
    password: "password123",
    accountType: "Business",
    roles: ["partner"],
    status: "Pending",
    createdAt: "2026-03-22T00:00:00.000Z",
  },
  {
    id: 8,
    name: "Admin Support",
    email: "support@admin.com",
    phone: "9876543215",
    password: "admin123",
    accountType: "Business",
    roles: ["admin"],
    status: "Active",
    createdAt: "2026-03-15T00:00:00.000Z",
  },
];

const seededProperties = [
  {
    id: 101,
    ownerId: 2,
    name: "Misty Valley Resort",
    type: "Hotel",
    location: "Ooty",
    latitude: null,
    longitude: null,
    description: "Premium hill-view resort with curated experiences in the Nilgiris.",
    imageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945",
    amenities: ["wifi", "parking", "breakfast", "pool"],
    priceFrom: 4800,
    rating: 4.8,
    reviewCount: 24,
    isFeatured: true,
    status: "Active",
    createdAt: "2026-03-24T00:00:00.000Z",
    rooms: [
      { id: 1001, propertyId: 101, name: "Deluxe Valley Room", type: "Deluxe", price: 4800, capacity: 2, imageUrl: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85", amenities: ["wifi", "breakfast"], isAvailable: true },
      { id: 1002, propertyId: 101, name: "Premium Suite", type: "Suite", price: 7200, capacity: 4, imageUrl: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267", amenities: ["wifi", "pool", "breakfast"], isAvailable: true },
      { id: 1005, propertyId: 101, name: "Economy Room", type: "Standard", price: 3200, capacity: 2, imageUrl: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304", amenities: ["wifi"], isAvailable: true },
    ],
    reviews: [
      { id: 1, userId: 3, userName: "Traveler Guest", entityId: 101, entityType: "property", rating: 5, comment: "Excellent stay and great views.", createdAt: "2026-03-24T00:00:00.000Z" },
    ],
  },
  {
    id: 102,
    ownerId: 2,
    name: "Coonoor Heritage Villa",
    type: "Villa",
    location: "Coonoor",
    latitude: null,
    longitude: null,
    description: "A restored heritage villa surrounded by tea estates.",
    imageUrl: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb",
    amenities: ["wifi", "parking", "security"],
    priceFrom: 6300,
    rating: 4.7,
    reviewCount: 18,
    isFeatured: true,
    status: "Active",
    createdAt: "2026-03-24T00:00:00.000Z",
    rooms: [
      { id: 1003, propertyId: 102, name: "Estate View Suite", type: "Suite", price: 6300, capacity: 3, imageUrl: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688", amenities: ["wifi", "parking"], isAvailable: true },
      { id: 1006, propertyId: 102, name: "Valley Room", type: "Standard", price: 4500, capacity: 2, imageUrl: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304", amenities: ["wifi"], isAvailable: true },
    ],
    reviews: [],
  },
  {
    id: 103,
    ownerId: 2,
    name: "Kotagiri Peak Homestay",
    type: "Homestay",
    location: "Kotagiri",
    latitude: null,
    longitude: null,
    description: "Quiet homestay ideal for slow travel and mountain escapes.",
    imageUrl: "https://images.unsplash.com/photo-1505691938895-1758d7feb511",
    amenities: ["wifi", "breakfast", "heater"],
    priceFrom: 3500,
    rating: 4.5,
    reviewCount: 10,
    isFeatured: false,
    status: "Active",
    createdAt: "2026-03-24T00:00:00.000Z",
    rooms: [
      { id: 1004, propertyId: 103, name: "Mountain Room", type: "Standard", price: 3500, capacity: 2, imageUrl: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85", amenities: ["wifi"], isAvailable: true },
    ],
    reviews: [],
  },
  {
    id: 104,
    ownerId: 2,
    name: "The Nilgiri Tea House",
    type: "Hotel",
    location: "Ooty",
    latitude: null,
    longitude: null,
    description: "Charming property with authentic tea house experience.",
    imageUrl: "https://images.unsplash.com/photo-1494145904049-0dca59b4bbad",
    amenities: ["wifi", "parking", "restaurant", "tea house"],
    priceFrom: 2800,
    rating: 4.6,
    reviewCount: 34,
    isFeatured: true,
    status: "Active",
    createdAt: "2026-03-24T00:00:00.000Z",
    rooms: [
      { id: 1007, propertyId: 104, name: "Cozy Room", type: "Standard", price: 2800, capacity: 2, imageUrl: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304", amenities: ["wifi"], isAvailable: true },
      { id: 1008, propertyId: 104, name: "Tea House Suite", type: "Suite", price: 5000, capacity: 2, imageUrl: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267", amenities: ["wifi", "tea house"], isAvailable: true },
    ],
    reviews: [],
  },
  {
    id: 105,
    ownerId: 2,
    name: "Kurinji Valley Resort",
    type: "Resort",
    location: "Coonoor",
    latitude: null,
    longitude: null,
    description: "Luxury resort with adventure activities and wellness center.",
    imageUrl: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f",
    amenities: ["wifi", "parking", "gym", "spa", "pool"],
    priceFrom: 8500,
    rating: 4.9,
    reviewCount: 89,
    isFeatured: true,
    status: "Active",
    createdAt: "2026-03-24T00:00:00.000Z",
    rooms: [
      { id: 1009, propertyId: 105, name: "Adventure Room", type: "Standard", price: 8500, capacity: 2, imageUrl: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304", amenities: ["wifi", "gym"], isAvailable: true },
      { id: 1010, propertyId: 105, name: "Luxury Suite", type: "Suite", price: 12000, capacity: 2, imageUrl: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267", amenities: ["wifi", "spa", "pool"], isAvailable: true },
      { id: 1011, propertyId: 105, name: "Family Villa", type: "Villa", price: 15000, capacity: 4, imageUrl: "https://images.unsplash.com/photo-1567521464027-f127ff144326", amenities: ["wifi", "kitchen", "garden"], isAvailable: true },
    ],
    reviews: [],
  },
];

const seededBookings = [
  {
    id: 10001,
    userId: 3,
    propertyId: 101,
    roomId: 1001,
    propertyName: "Misty Valley Resort",
    roomName: "Deluxe Valley Room",
    checkIn: "2026-03-28",
    checkOut: "2026-03-30",
    guests: 2,
    status: "Confirmed",
    paymentStatus: "Paid",
    totalAmount: 9600,
    createdAt: "2026-03-24T00:00:00.000Z",
  },
  {
    id: 10002,
    userId: 4,
    propertyId: 102,
    roomId: 1003,
    propertyName: "Coonoor Heritage Villa",
    roomName: "Estate View Suite",
    checkIn: "2026-04-01",
    checkOut: "2026-04-03",
    guests: 3,
    status: "Confirmed",
    paymentStatus: "Paid",
    totalAmount: 12600,
    createdAt: "2026-03-23T00:00:00.000Z",
  },
  {
    id: 10003,
    userId: 5,
    propertyId: 104,
    roomId: 1008,
    propertyName: "The Nilgiri Tea House",
    roomName: "Tea House Suite",
    checkIn: "2026-03-25",
    checkOut: "2026-03-26",
    guests: 2,
    status: "Confirmed",
    paymentStatus: "Paid",
    totalAmount: 5000,
    createdAt: "2026-03-22T00:00:00.000Z",
  },
  {
    id: 10004,
    userId: 3,
    propertyId: 105,
    roomId: 1010,
    propertyName: "Kurinji Valley Resort",
    roomName: "Luxury Suite",
    checkIn: "2026-04-05",
    checkOut: "2026-04-08",
    guests: 2,
    status: "Pending",
    paymentStatus: "Pending",
    totalAmount: 36000,
    createdAt: "2026-03-24T00:00:00.000Z",
  },
];
const seededBuses = [
  {
    id: 201,
    vendorId: 1,
    name: "SRS Travels",
    from: "Ooty",
    to: "Chennai",
    departureTime: "21:00",
    arrivalTime: "06:30",
    price: 1250,
    totalSeats: 36,
    availableSeats: 18,
    busType: "A/C Sleeper (2+1)",
    rating: 4.5,
    reviews: "1.2k",
    amenities: ["wifi", "plug", "water"],
    boardingPoints: [
      { id: 1, name: "Ooty Main Bus Stand", time: "21:00" },
      { id: 2, name: "Charing Cross", time: "21:15" },
      { id: 3, name: "Coonoor Bridge", time: "21:45" },
    ],
    droppingPoints: [
      { id: 4, name: "Koyambedu", time: "05:30" },
      { id: 5, name: "Guindy Estate", time: "06:00" },
      { id: 6, name: "Adyar Signal", time: "06:30" },
    ],
  },
  {
    id: 202,
    vendorId: 2,
    name: "Orange Tours & Travels",
    from: "Ooty",
    to: "Chennai",
    departureTime: "20:30",
    arrivalTime: "05:00",
    price: 1650,
    totalSeats: 36,
    availableSeats: 11,
    busType: "A/C Sleeper (2+1) - Scania",
    rating: 4.8,
    reviews: "2.1k",
    amenities: ["wifi", "plug", "water", "tv"],
    boardingPoints: [
      { id: 7, name: "Ooty Main Bus Stand", time: "20:30" },
      { id: 8, name: "Coonoor Junction", time: "21:00" },
    ],
    droppingPoints: [
      { id: 9, name: "Koyambedu", time: "05:00" },
      { id: 10, name: "Vadapalani", time: "05:20" },
    ],
  },
  {
    id: 203,
    vendorId: 3,
    name: "KPN Travels",
    from: "Ooty",
    to: "Bangalore",
    departureTime: "22:15",
    arrivalTime: "07:45",
    price: 980,
    totalSeats: 36,
    availableSeats: 22,
    busType: "Non A/C Seater / Sleeper",
    rating: 3.8,
    reviews: "850",
    amenities: ["plug", "water"],
    boardingPoints: [
      { id: 11, name: "Ooty Main Bus Stand", time: "22:15" },
      { id: 12, name: "Coonoor Bridge", time: "22:40" },
    ],
    droppingPoints: [
      { id: 13, name: "Madiwala", time: "07:10" },
      { id: 14, name: "Majestic", time: "07:45" },
    ],
  },
  {
    id: 204,
    vendorId: 1,
    name: "SRS Travels Express",
    from: "Coonoor",
    to: "Bangalore",
    departureTime: "20:00",
    arrivalTime: "06:30",
    price: 1100,
    totalSeats: 42,
    availableSeats: 15,
    busType: "A/C Sleeper (2+2)",
    rating: 4.7,
    reviews: "950",
    amenities: ["wifi", "plug", "water", "phone charger"],
    boardingPoints: [
      { id: 15, name: "Coonoor Bus Stand", time: "20:00" },
      { id: 16, name: "Coonoor Junction", time: "20:15" },
    ],
    droppingPoints: [
      { id: 17, name: "Shantinagar", time: "06:00" },
      { id: 18, name: "Majestic", time: "06:30" },
    ],
  },
  {
    id: 205,
    vendorId: 4,
    name: "Green Hills Transport",
    from: "Mettupalayam",
    to: "Chennai",
    departureTime: "19:30",
    arrivalTime: "05:30",
    price: 1450,
    totalSeats: 32,
    availableSeats: 8,
    busType: "A/C Seater",
    rating: 4.6,
    reviews: "720",
    amenities: ["wifi", "water", "snacks"],
    boardingPoints: [
      { id: 19, name: "Mettupalayam Station", time: "19:30" },
    ],
    droppingPoints: [
      { id: 20, name: "Koyambedu", time: "05:30" },
    ],
  },
  {
    id: 206,
    vendorId: 5,
    name: "Premium Nilgiris Express",
    from: "Ooty",
    to: "Coimbatore",
    departureTime: "08:00",
    arrivalTime: "11:00",
    price: 550,
    totalSeats: 36,
    availableSeats: 20,
    busType: "A/C Seater",
    rating: 4.4,
    reviews: "480",
    amenities: ["wifi", "water"],
    boardingPoints: [
      { id: 21, name: "Ooty Main Bus Stand", time: "08:00" },
      { id: 22, name: "Coonoor Junction", time: "08:45" },
    ],
    droppingPoints: [
      { id: 23, name: "Coimbatore Bus Station", time: "11:00" },
    ],
  },
];

function read(key, seed) {
  const raw = localStorage.getItem(key);
  if (!raw) {
    localStorage.setItem(key, JSON.stringify(seed));
    return structuredClone(seed);
  }

  try {
    return JSON.parse(raw);
  } catch {
    localStorage.setItem(key, JSON.stringify(seed));
    return structuredClone(seed);
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getUsers() {
  return read(USERS_KEY, seededUsers);
}

function setUsers(users) {
  write(USERS_KEY, users);
}

function getPropertiesStore() {
  return read(PROPERTIES_KEY, seededProperties);
}

function setPropertiesStore(properties) {
  write(PROPERTIES_KEY, properties);
}

function getBookingsStore() {
  return read(BOOKINGS_KEY, seededBookings);
}

function setBookingsStore(bookings) {
  write(BOOKINGS_KEY, bookings);
}

function getBusBookingsStore() {
  return read(BUS_BOOKINGS_KEY, []);
}

function setBusBookingsStore(bookings) {
  write(BUS_BOOKINGS_KEY, bookings);
}

function getBusSeatsStore() {
  return read(
    BUS_SEATS_KEY,
    Object.fromEntries(
      seededBuses.map((bus) => [
        bus.id,
        Array.from({ length: bus.totalSeats }, (_, index) => {
          const seatNumber = `${Math.floor(index / 3) + 1}${String.fromCharCode(65 + (index % 3))}`;
          return {
            id: bus.id * 1000 + index + 1,
            busId: bus.id,
            seatNumber,
            status: index % 7 === 0 ? "Booked" : index % 11 === 0 ? "Female" : "Available",
            price: index < 12 ? bus.price + 250 : bus.price,
            deck: index < 18 ? "Lower" : "Upper",
            type: index < 12 ? "Sleeper" : "Seater",
          };
        }),
      ]),
    ),
  );
}

function setBusSeatsStore(seats) {
  write(BUS_SEATS_KEY, seats);
}

function getCurrentUser() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}

export async function demoLogin(payload) {
  const users = getUsers();
  const user = users.find((entry) => entry.email.toLowerCase() === String(payload.email).toLowerCase());

  if (!user || user.password !== payload.password) {
    const error = new Error("Invalid email or password");
    error.response = { status: 401, data: { error: "Invalid email or password" } };
    throw error;
  }

  if (user.status === "Suspended") {
    const error = new Error("Account suspended");
    error.response = { status: 403, data: { error: "Account suspended" } };
    throw error;
  }

  return {
    data: {
      token: `demo-token-${user.id}`,
      user: normalizeUser(user),
    },
  };
}

export async function demoRegister(payload) {
  const users = getUsers();
  const exists = users.some((entry) => entry.email.toLowerCase() === String(payload.email).toLowerCase());

  if (exists) {
    const error = new Error("Email already registered");
    error.response = { status: 400, data: { error: "Email already registered" } };
    throw error;
  }

  const nextUser = {
    id: Date.now(),
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    password: payload.password,
    accountType: payload.accountType,
    roles: [payload.accountType === "Business" ? "partner" : "user"],
    status: "Active",
    createdAt: new Date().toISOString(),
  };

  users.push(nextUser);
  setUsers(users);

  return {
    data: {
      token: `demo-token-${nextUser.id}`,
      user: normalizeUser(nextUser),
    },
  };
}

export async function demoGetFeaturedProperties() {
  return getPropertiesStore().filter((property) => property.isFeatured);
}

export async function demoGetProperties() {
  return getPropertiesStore().filter((property) => property.status === "Active");
}

export async function demoGetPropertyById(id) {
  const property = getPropertiesStore().find((entry) => entry.id === Number(id));
  if (!property) {
    const error = new Error("Property not found");
    error.response = { status: 404, data: { error: "Property not found" } };
    throw error;
  }
  return property;
}

export async function demoCreateProperty(payload) {
  const currentUser = getCurrentUser();
  const properties = getPropertiesStore();
  const nextProperty = {
    id: Date.now(),
    ownerId: currentUser?.id || 2,
    name: payload.name,
    type: payload.type,
    location: payload.location,
    latitude: null,
    longitude: null,
    description: payload.description,
    imageUrl: payload.imageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945",
    amenities: payload.amenities || [],
    priceFrom: 0,
    rating: 0,
    reviewCount: 0,
    isFeatured: false,
    status: "Active",
    createdAt: new Date().toISOString(),
    rooms: [],
    reviews: [],
  };
  properties.unshift(nextProperty);
  setPropertiesStore(properties);
  return nextProperty;
}

export async function demoDeleteProperty(id) {
  const properties = getPropertiesStore().filter((property) => property.id !== Number(id));
  setPropertiesStore(properties);
  return { success: true };
}

export async function demoGetAdminUsers() {
  return getUsers().map((user) => normalizeUser(user));
}

export async function demoUpdateAdminUserStatus(id, status) {
  const users = getUsers();
  const index = users.findIndex((entry) => entry.id === Number(id));
  if (index >= 0) {
    users[index] = { ...users[index], status };
    setUsers(users);
    return normalizeUser(users[index]);
  }
  throw new Error("User not found");
}

export async function demoGetAdminBookings() {
  return getBookingsStore();
}

export async function demoGetAdminProperties() {
  return getPropertiesStore();
}

export async function demoGetAdminStats() {
  const users = getUsers();
  const properties = getPropertiesStore();
  const bookings = getBookingsStore();
  return {
    totalUsers: users.length,
    totalProperties: properties.length,
    totalBookings: bookings.length,
    totalRevenue: bookings.reduce((sum, booking) => sum + Number(booking.totalAmount || 0), 0),
    activeRides: 0,
    pendingApprovals: users.filter((user) => user.status === "Pending").length,
    recentBookings: bookings.slice(-5).reverse(),
  };
}

export async function demoConfirmBooking(payload) {
  const currentUser = getCurrentUser();
  const properties = getPropertiesStore();
  const bookings = getBookingsStore();
  const property = properties.find((entry) => entry.id === Number(payload.propertyId));
  const room = property?.rooms?.find((entry) => entry.id === Number(payload.roomId));

  if (!property || !room) {
    const error = new Error("Room not found");
    error.response = { status: 404, data: { error: "Room not found" } };
    throw error;
  }

  const checkIn = new Date(payload.checkIn);
  const checkOut = new Date(payload.checkOut);
  const nights = Math.max(1, Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)));
  const booking = {
    id: Date.now(),
    userId: currentUser?.id || 3,
    propertyId: property.id,
    roomId: room.id,
    propertyName: property.name,
    roomName: room.name,
    checkIn: payload.checkIn,
    checkOut: payload.checkOut,
    guests: payload.guests,
    status: "Confirmed",
    paymentStatus: "Pending",
    totalAmount: room.price * nights,
    createdAt: new Date().toISOString(),
  };

  bookings.push(booking);
  setBookingsStore(bookings);
  return { data: booking };
}

export async function demoGetUserBookings() {
  const currentUser = getCurrentUser();
  return getBookingsStore().filter((booking) => booking.userId === currentUser?.id);
}

export async function demoCancelUserBooking(id) {
  const bookings = getBookingsStore();
  const index = bookings.findIndex((entry) => entry.id === Number(id));
  if (index >= 0) {
    bookings[index] = { ...bookings[index], status: "Cancelled", paymentStatus: "Refunded" };
    setBookingsStore(bookings);
    return bookings[index];
  }
  throw new Error("Booking not found");
}

export async function demoGetBuses(filters = {}) {
  const buses = seededBuses.map((bus) => {
    const seatMap = getBusSeatsStore()[bus.id] || [];
    const availableSeats = seatMap.filter((seat) => seat.status === "Available" || seat.status === "Female").length;
    return { ...bus, availableSeats };
  });

  return buses.filter((bus) => {
    const fromMatch = !filters.from || bus.from.toLowerCase().includes(String(filters.from).toLowerCase());
    const toMatch = !filters.to || bus.to.toLowerCase().includes(String(filters.to).toLowerCase());
    return fromMatch && toMatch;
  });
}

export async function demoGetBusSeats(busId) {
  return getBusSeatsStore()[Number(busId)] || [];
}

export async function demoBookBus(payload) {
  const currentUser = getCurrentUser();
  const seatStore = getBusSeatsStore();
  const bus = seededBuses.find((entry) => entry.id === Number(payload.busId));
  const seats = seatStore[payload.busId] || [];
  const selectedSeats = seats.filter((seat) => payload.seatIds.includes(seat.id));

  if (!bus || selectedSeats.length !== payload.seatIds.length) {
    const error = new Error("Some seats are no longer available");
    error.response = { status: 400, data: { error: "Some seats are no longer available" } };
    throw error;
  }

  seatStore[payload.busId] = seats.map((seat) =>
    payload.seatIds.includes(seat.id) ? { ...seat, status: "Booked" } : seat,
  );
  setBusSeatsStore(seatStore);

  const bookings = getBusBookingsStore();
  const booking = {
    id: Date.now(),
    userId: currentUser?.id || 3,
    busId: bus.id,
    busName: bus.name,
    from: bus.from,
    to: bus.to,
    departureTime: bus.departureTime,
    seatNumbers: selectedSeats.map((seat) => seat.seatNumber),
    passengerName: payload.passengerName,
    passengerPhone: payload.passengerPhone,
    totalAmount: selectedSeats.reduce((sum, seat) => sum + seat.price, 0),
    status: "Confirmed",
    createdAt: new Date().toISOString(),
  };

  bookings.push(booking);
  setBusBookingsStore(bookings);
  return booking;
}

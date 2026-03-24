import { demoAdventures, demoCabOptions, demoPackages } from "./demoTravelData";

const PROPERTIES_KEY = "nilgiris_demo_properties";
const ALL_BOOKINGS_KEY = "nilgiris_demo_all_bookings";
const BUS_SEATS_KEY = "nilgiris_demo_bus_seats";
const LEGACY_HOTEL_BOOKINGS_KEY = "nilgiris_demo_bookings";
const LEGACY_BUS_BOOKINGS_KEY = "nilgiris_demo_bus_bookings";

const demoBuses = [
  { id: 201, name: "SRS Travels", from: "Ooty", to: "Chennai", departureTime: "21:00", arrivalTime: "06:30" },
  { id: 202, name: "Orange Tours & Travels", from: "Ooty", to: "Chennai", departureTime: "20:30", arrivalTime: "05:00" },
  { id: 203, name: "KPN Travels", from: "Ooty", to: "Bangalore", departureTime: "22:15", arrivalTime: "07:45" },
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

function getCurrentUser() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}

function getBookings() {
  return read(ALL_BOOKINGS_KEY, []);
}

function setBookings(bookings) {
  write(ALL_BOOKINGS_KEY, bookings);
}

function getProperties() {
  return read(PROPERTIES_KEY, []);
}

function getBusSeats() {
  return read(BUS_SEATS_KEY, {});
}

function setBusSeats(seats) {
  write(BUS_SEATS_KEY, seats);
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;
}

function createBookingCode() {
  return `NLG${Date.now().toString().slice(-8)}`;
}

function formatDate(value) {
  if (!value) return "TBC";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function getPolicy(type) {
  const policies = {
    Hotel: {
      title: "Flexible Stay Policy",
      summary: "Free cancellation until 48 hours before check-in.",
      points: ["Free cancellation up to 48 hours before stay.", "Partial deduction may apply after that.", "Voucher is issued immediately after payment."],
    },
    Bus: {
      title: "Bus Travel Policy",
      summary: "Free cancellation until 12 hours before departure.",
      points: ["Carry government ID.", "Reach boarding point 15 minutes early.", "Operator may adjust exact boarding bay."],
    },
    Cab: {
      title: "Cab Transfer Policy",
      summary: "Free cancellation until 6 hours before pickup.",
      points: ["Driver details are shared closer to departure.", "Waiting time beyond grace period may be chargeable.", "Pickup and drop can be managed from My Bookings."],
    },
    Package: {
      title: "Package Policy",
      summary: "Free cancellation until 72 hours before departure.",
      points: ["Vouchers are issued after payment.", "Inclusions stay fixed once confirmed.", "Custom changes may alter final pricing in live mode."],
    },
    Adventure: {
      title: "Adventure Policy",
      summary: "Free cancellation until 24 hours before slot time.",
      points: ["Safety briefing is mandatory.", "Weather reschedules are supported.", "Carry valid ID at reporting point."],
    },
  };

  return policies[type] || policies.Hotel;
}

function createBookingRecord({
  userId,
  type,
  title,
  location,
  travelDate,
  travelers,
  totalAmount,
  image,
  billing,
  traveler,
  lineItems,
  metadata = {},
}) {
  const now = new Date().toISOString();
  const booking = {
    id: createId("booking"),
    bookingCode: createBookingCode(),
    userId: userId || getCurrentUser()?.id || 3,
    type,
    title,
    location,
    travelDate,
    travelDateLabel: Array.isArray(travelDate) ? `${formatDate(travelDate[0])} - ${formatDate(travelDate[1])}` : formatDate(travelDate),
    travelers,
    totalAmount,
    image,
    status: "Confirmed",
    paymentStatus: "Paid",
    billing,
    traveler,
    policy: getPolicy(type),
    metadata,
    notifications: [
      { id: createId("sms"), channel: "SMS", recipient: billing.phone, status: "Sent", mode: "Demo", sentAt: now },
      { id: createId("email"), channel: "Email", recipient: billing.email, status: "Sent", mode: "Demo", sentAt: now },
    ],
    updates: [
      { id: createId("update"), title: "Booking created", description: "Your booking has been created and added to your account.", status: "completed", time: now },
      { id: createId("update"), title: "Payment confirmed", description: `Payment of INR ${Number(totalAmount).toLocaleString("en-IN")} confirmed.`, status: "completed", time: now },
      { id: createId("update"), title: "Voucher issued", description: "Invoice and travel confirmation are ready for download.", status: "completed", time: now },
    ],
    invoice: {
      invoiceNumber: `INV-${Date.now().toString().slice(-7)}`,
      issuedAt: now,
      items: lineItems,
      total: totalAmount,
      billedTo: billing,
    },
    createdAt: now,
  };

  return booking;
}

function migrateLegacyBookings() {
  const unified = getBookings();
  if (unified.length > 0) {
    return unified;
  }

  const legacyHotels = read(LEGACY_HOTEL_BOOKINGS_KEY, []);
  const legacyBuses = read(LEGACY_BUS_BOOKINGS_KEY, []);
  if (legacyHotels.length === 0 && legacyBuses.length === 0) {
    return unified;
  }

  const migrated = [
    ...legacyHotels.map((booking) =>
      createBookingRecord({
        userId: booking.userId,
        type: "Hotel",
        title: booking.propertyName || "Property",
        location: booking.location || "Nilgiris",
        travelDate: [booking.checkIn, booking.checkOut],
        travelers: Number(booking.guests || 1),
        totalAmount: Number(booking.totalAmount || 0),
        image: "https://images.unsplash.com/photo-1566073771259-6a8506099945",
        billing: {
          name: "Primary Traveller",
          email: "traveller@nilgiris.demo",
          phone: "9000000000",
          address: "Nilgiris, Tamil Nadu",
        },
        traveler: {
          name: "Primary Traveller",
          email: "traveller@nilgiris.demo",
          phone: "9000000000",
        },
        lineItems: [
          { label: booking.roomName || "Room stay", quantity: 1, amount: Number(booking.totalAmount || 0) },
        ],
        metadata: { legacyId: booking.id, propertyId: booking.propertyId, roomId: booking.roomId },
      }),
    ),
    ...legacyBuses.map((booking) =>
      createBookingRecord({
        userId: booking.userId,
        type: "Bus",
        title: `${booking.from} to ${booking.to}`,
        location: `${booking.from} - ${booking.to}`,
        travelDate: booking.createdAt,
        travelers: Number(booking.seatNumbers?.length || 1),
        totalAmount: Number(booking.totalAmount || 0),
        image: "https://images.unsplash.com/photo-1502741338009-cac2772e18bc?q=80&w=1200",
        billing: {
          name: booking.passengerName || "Bus Traveller",
          email: "traveller@nilgiris.demo",
          phone: booking.passengerPhone || "9000000000",
          address: "Nilgiris, Tamil Nadu",
        },
        traveler: {
          name: booking.passengerName || "Bus Traveller",
          email: "traveller@nilgiris.demo",
          phone: booking.passengerPhone || "9000000000",
        },
        lineItems: [
          { label: `${booking.busName || "Bus"} fare`, quantity: Number(booking.seatNumbers?.length || 1), amount: Number(booking.totalAmount || 0) },
        ],
        metadata: { legacyId: booking.id, busId: booking.busId, seatNumbers: booking.seatNumbers || [] },
      }),
    ),
  ];

  setBookings(migrated);
  write(LEGACY_HOTEL_BOOKINGS_KEY, []);
  write(LEGACY_BUS_BOOKINGS_KEY, []);
  return migrated;
}

export async function demoCreateUnifiedBooking(payload) {
  const billing = {
    name: payload.billingName || payload.travelerName,
    email: payload.billingEmail || payload.travelerEmail,
    phone: payload.billingPhone || payload.travelerPhone,
    address: payload.billingAddress || "Nilgiris, Tamil Nadu",
  };
  const traveler = {
    name: payload.travelerName,
    email: payload.travelerEmail,
    phone: payload.travelerPhone,
  };

  if (!billing.name || !billing.email || !billing.phone) {
    const error = new Error("Billing details are required");
    error.response = { status: 400, data: { error: "Billing details are required" } };
    throw error;
  }

  let booking;

  if (payload.type === "Hotel") {
    const property = getProperties().find((item) => item.id === Number(payload.propertyId));
    const room = property?.rooms?.find((item) => item.id === Number(payload.roomId));
    if (!property || !room) {
      const error = new Error("Room not found");
      error.response = { status: 404, data: { error: "Room not found" } };
      throw error;
    }

    const checkIn = new Date(payload.checkIn);
    const checkOut = new Date(payload.checkOut);
    const nights = Math.max(1, Math.ceil((checkOut.getTime() - checkIn.getTime()) / 86400000));
    const baseAmount = room.price * nights;
    const serviceFee = 420;
    booking = createBookingRecord({
      type: "Hotel",
      title: property.name,
      location: property.location,
      travelDate: [payload.checkIn, payload.checkOut],
      travelers: Number(payload.guests || 1),
      totalAmount: Number(payload.totalAmount || baseAmount + serviceFee),
      image: property.imageUrl,
      billing,
      traveler,
      lineItems: [
        { label: room.name, quantity: nights, amount: baseAmount },
        { label: "Platform service fee", quantity: 1, amount: serviceFee },
      ],
      metadata: { propertyId: property.id, roomId: room.id, roomName: room.name, nights, guests: Number(payload.guests || 1) },
    });
  }

  if (payload.type === "Bus") {
    const bus = demoBuses.find((item) => item.id === Number(payload.busId));
    const seatStore = getBusSeats();
    const busSeats = seatStore[payload.busId] || [];
    const selectedSeats = busSeats.filter((seat) => (payload.seatIds || []).includes(seat.id));
    if (!bus || selectedSeats.length !== (payload.seatIds || []).length || selectedSeats.some((seat) => seat.status === "Booked")) {
      const error = new Error("Selected seats are no longer available");
      error.response = { status: 400, data: { error: "Selected seats are no longer available" } };
      throw error;
    }

    seatStore[payload.busId] = busSeats.map((seat) =>
      (payload.seatIds || []).includes(seat.id) ? { ...seat, status: "Booked" } : seat,
    );
    setBusSeats(seatStore);

    booking = createBookingRecord({
      type: "Bus",
      title: `${bus.from} to ${bus.to}`,
      location: `${bus.from} - ${bus.to}`,
      travelDate: payload.travelDate,
      travelers: selectedSeats.length,
      totalAmount: selectedSeats.reduce((sum, seat) => sum + Number(seat.price || 0), 0),
      image: "https://images.unsplash.com/photo-1502741338009-cac2772e18bc?q=80&w=1200",
      billing,
      traveler,
      lineItems: selectedSeats.map((seat) => ({ label: `Seat ${seat.seatNumber}`, quantity: 1, amount: seat.price })),
      metadata: {
        busId: bus.id,
        busName: bus.name,
        from: bus.from,
        to: bus.to,
        departureTime: bus.departureTime,
        arrivalTime: bus.arrivalTime,
        seatIds: payload.seatIds,
        seatNumbers: selectedSeats.map((seat) => seat.seatNumber),
        boardingPoint: payload.boardingPoint,
        droppingPoint: payload.droppingPoint,
      },
    });
  }

  if (payload.type === "Cab") {
    const ride = demoCabOptions.find((item) => item.id === Number(payload.rideId));
    if (!ride) {
      const error = new Error("Cab option not found");
      error.response = { status: 404, data: { error: "Cab option not found" } };
      throw error;
    }

    booking = createBookingRecord({
      type: "Cab",
      title: ride.name,
      location: `${payload.from} to ${payload.to}`,
      travelDate: payload.travelDate,
      travelers: Number(payload.passengers || 1),
      totalAmount: Number(payload.totalAmount || ride.baseFare),
      image: ride.image,
      billing,
      traveler,
      lineItems: [{ label: `${ride.name} transfer`, quantity: 1, amount: Number(payload.totalAmount || ride.baseFare) }],
      metadata: { rideId: ride.id, from: payload.from, to: payload.to, tripType: payload.tripType, bags: ride.bags, seats: ride.seats },
    });
  }

  if (payload.type === "Package") {
    const packageItem = demoPackages.find((item) => item.id === Number(payload.packageId));
    if (!packageItem) {
      const error = new Error("Package not found");
      error.response = { status: 404, data: { error: "Package not found" } };
      throw error;
    }

    const travelers = Number(payload.travelers || 2);
    booking = createBookingRecord({
      type: "Package",
      title: packageItem.title,
      location: payload.location || "Nilgiris",
      travelDate: payload.travelDate,
      travelers,
      totalAmount: Number(payload.totalAmount || packageItem.price * travelers),
      image: packageItem.image,
      billing,
      traveler,
      lineItems: [{ label: `${packageItem.title} package`, quantity: travelers, amount: Number(payload.totalAmount || packageItem.price * travelers) }],
      metadata: { packageId: packageItem.id, duration: packageItem.duration, category: packageItem.category, includes: packageItem.includes },
    });
  }

  if (payload.type === "Adventure") {
    const activity = demoAdventures.find((item) => item.id === Number(payload.adventureId));
    if (!activity) {
      const error = new Error("Adventure not found");
      error.response = { status: 404, data: { error: "Adventure not found" } };
      throw error;
    }

    const travelers = Number(payload.travelers || 1);
    booking = createBookingRecord({
      type: "Adventure",
      title: activity.title,
      location: payload.location || "Nilgiris",
      travelDate: payload.travelDate,
      travelers,
      totalAmount: Number(payload.totalAmount || activity.price * travelers),
      image: activity.image,
      billing,
      traveler,
      lineItems: [{ label: `${activity.title} activity`, quantity: travelers, amount: Number(payload.totalAmount || activity.price * travelers) }],
      metadata: { adventureId: activity.id, duration: activity.duration, difficulty: activity.difficulty, category: activity.category },
    });
  }

  if (!booking) {
    const error = new Error("Unsupported booking type");
    error.response = { status: 400, data: { error: "Unsupported booking type" } };
    throw error;
  }

  const bookings = migrateLegacyBookings();
  bookings.unshift(booking);
  setBookings(bookings);
  return { data: booking };
}

export async function demoGetUnifiedUserBookings() {
  const userId = getCurrentUser()?.id;
  return migrateLegacyBookings()
    .filter((booking) => booking.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function demoGetAllUnifiedBookings() {
  return migrateLegacyBookings();
}

export async function demoGetUnifiedBookingStats() {
  const bookings = getBookings();
  return {
    totalBookings: bookings.length,
    totalRevenue: bookings.reduce((sum, booking) => sum + Number(booking.totalAmount || 0), 0),
    recentBookings: bookings.slice(0, 5),
    activeRides: bookings.filter((booking) => booking.type === "Bus" || booking.type === "Cab").length,
  };
}

export async function demoCancelUnifiedBooking(id) {
  const bookings = migrateLegacyBookings();
  const index = bookings.findIndex((booking) => booking.id === id || booking.id === Number(id));
  if (index < 0) {
    throw new Error("Booking not found");
  }

  const booking = bookings[index];
  if (booking.type === "Bus" && booking.metadata?.busId && booking.metadata?.seatIds?.length) {
    const seatStore = getBusSeats();
    const busSeats = seatStore[booking.metadata.busId] || [];
    seatStore[booking.metadata.busId] = busSeats.map((seat) =>
      booking.metadata.seatIds.includes(seat.id) ? { ...seat, status: "Available" } : seat,
    );
    setBusSeats(seatStore);
  }

  bookings[index] = {
    ...booking,
    status: "Cancelled",
    paymentStatus: "Refund Initiated",
    updates: [
      {
        id: createId("update"),
        title: "Booking cancelled",
        description: "Cancellation recorded. Refund processing has been initiated.",
        status: "cancelled",
        time: new Date().toISOString(),
      },
      ...(booking.updates || []),
    ],
  };
  setBookings(bookings);
  return bookings[index];
}

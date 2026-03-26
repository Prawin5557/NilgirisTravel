/**
 * Nilgiris Travel - Financial & Document Utilities
 * Handles professional currency formatting and invoice generation.
 */

/**
 * Formats numbers into Indian Rupee (INR) currency strings.
 * Example: 15000 -> ₹15,000
 */
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

/**
 * Formats ISO dates into readable Indian standard time.
 */
export const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Generates and downloads a structured professional text invoice.
 * Wired to: Booking Success Page & My Bookings Dashboard.
 */
export const downloadBookingInvoice = (booking) => {
  if (!booking) return;

  const total = Number(booking.finalAmount || booking.totalAmount || 0);
  const basePrice = Math.round(total / 1.18); // Calculating base from total (backward from 18% GST)
  const gstAmount = total - basePrice;

  const separator = "------------------------------------------";
  
  const invoiceTemplate = [
    "NILGIRIS TRAVEL - OFFICIAL INVOICE",
    "Digital Gateway to the Blue Mountains",
    separator,
    `INVOICE ID   : ${booking.bookingCode || "NT-DRAFT"}`,
    `DATE ISSUED  : ${formatDate(booking.createdAt || new Date())}`,
    `STATUS       : ${booking.status?.toUpperCase() || "CONFIRMED"}`,
    separator,
    "",
    "CUSTOMER DETAILS",
    `NAME         : ${booking.travelerName || booking.billingName || "Valued Guest"}`,
    `CONTACT      : ${booking.travelerPhone || "N/A"}`,
    `EMAIL        : ${booking.travelerEmail || "N/A"}`,
    "",
    "TRIP DETAILS",
    `SERVICE      : ${booking.type || "Travel Service"}`,
    `EXPERIENCE   : ${booking.title || "N/A"}`,
    `LOCATION     : ${booking.location || "Nilgiris, Tamil Nadu"}`,
    `TRAVEL DATE  : ${booking.travelDateLabel || booking.travelDate || "N/A"}`,
    "",
    "PAYMENT SUMMARY",
    separator,
    `Base Amount          : ${formatCurrency(basePrice)}`,
    `GST (18%)            : ${formatCurrency(gstAmount)}`,
    separator,
    `TOTAL PAID           : ${formatCurrency(total)}`,
    separator,
    "",
    "IMPORTANT INFORMATION",
    "1. Please carry a valid Govt. ID during travel.",
    "2. For Cabs/Buses, reach 15 mins prior to departure.",
    "3. Cancellation policies apply as per service terms.",
    "",
    "Support: hello@nilgiristravel.com",
    "Thank you for choosing Nilgiris Travel!",
    "www.nilgiristravel.com",
  ];

  // Logic to generate the file download
  const blob = new Blob([invoiceTemplate.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  
  link.href = url;
  link.download = `Invoice_${booking.bookingCode || "Booking"}.txt`;
  document.body.appendChild(link);
  link.click();
  
  // Cleanup
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
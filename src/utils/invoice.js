export function formatCurrency(amount) {
  return `\u20B9${Number(amount || 0).toLocaleString("en-IN")}`;
}

export function downloadBookingInvoice(booking) {
  const lines = [
    "Nilgiris Travel Invoice",
    `Invoice No: ${booking?.invoice?.invoiceNumber || booking?.bookingCode || "N/A"}`,
    `Booking Code: ${booking?.bookingCode || "N/A"}`,
    `Issued At: ${new Date(booking?.invoice?.issuedAt || booking?.createdAt || Date.now()).toLocaleString("en-IN")}`,
    "",
    `Booking Type: ${booking?.type || "N/A"}`,
    `Title: ${booking?.title || "N/A"}`,
    `Location: ${booking?.location || "N/A"}`,
    `Travel Date: ${booking?.travelDateLabel || "N/A"}`,
    "",
    "Billing Details",
    `Name: ${booking?.billing?.name || "N/A"}`,
    `Email: ${booking?.billing?.email || "N/A"}`,
    `Phone: ${booking?.billing?.phone || "N/A"}`,
    `Address: ${booking?.billing?.address || "N/A"}`,
    "",
    "Items",
    ...(booking?.invoice?.items || []).map(
      (item) => `${item.label} x${item.quantity} - ${formatCurrency(item.amount)}`,
    ),
    "",
    `Total: ${formatCurrency(booking?.invoice?.total || booking?.totalAmount || 0)}`,
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${booking?.bookingCode || "nilgiris-booking"}-invoice.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BellRing,
  Briefcase,
  Bus,
  Calendar,
  Car,
  ChevronDown,
  ChevronUp,
  Download,
  Hotel,
  MapPin,
  Mountain,
  Package2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useBooking } from "../context/BookingContext";
import { downloadBookingInvoice, formatCurrency } from "../utils/invoice";

const filters = ["All", "Hotel", "Bus", "Cab", "Package", "Adventure", "Cancelled"];

export default function MyBookings() {
  const navigate = useNavigate();
  const { bookings, loading, error, removeBooking } = useBooking();
  const [activeFilter, setActiveFilter] = useState("All");
  const [expandedId, setExpandedId] = useState(null);

  const filteredBookings = useMemo(() => {
    if (activeFilter === "All") return bookings;
    if (activeFilter === "Cancelled") return bookings.filter((booking) => booking.status === "Cancelled");
    return bookings.filter((booking) => booking.type === activeFilter);
  }, [activeFilter, bookings]);

  const handleCancel = async (bookingId) => {
    try {
      await removeBooking(bookingId);
      toast.success("Booking cancelled successfully.");
    } catch (cancelError) {
      toast.error(cancelError.response?.data?.error || "Unable to cancel booking.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-blue-600">Unified Booking Center</p>
            <h1 className="mt-2 text-4xl font-black text-slate-900">My Bookings</h1>
            <p className="mt-2 text-slate-500">Hotels, cabs, buses, packages, and adventures are managed in one place.</p>
          </div>
          <div className="rounded-[1.5rem] border border-slate-100 bg-white px-5 py-4 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">Total Records</p>
            <p className="mt-2 text-3xl font-black text-slate-900">{bookings.length}</p>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-3">
          {filters.map((item) => (
            <button
              key={item}
              onClick={() => setActiveFilter(item)}
              className={`rounded-full px-5 py-3 text-sm font-black transition ${
                activeFilter === item ? "bg-slate-900 text-white" : "bg-white text-slate-600 shadow-sm hover:text-blue-600"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="rounded-[2.5rem] border border-slate-100 bg-white py-20 text-center">
            <p className="text-sm font-bold text-slate-500">Loading your bookings...</p>
          </div>
        ) : error ? (
          <div className="rounded-[2.5rem] border border-rose-100 bg-white py-20 text-center">
            <h2 className="text-2xl font-black text-slate-900">Unable to load bookings</h2>
            <p className="mt-2 text-slate-500">{error}</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="rounded-[2.5rem] border-2 border-dashed border-slate-200 bg-white py-20 text-center">
            <Briefcase size={56} className="mx-auto text-slate-200" />
            <h2 className="mt-6 text-2xl font-black text-slate-900">No bookings found</h2>
            <p className="mt-2 text-slate-500">Start a new trip and it will appear here with billing, updates, and cancellation controls.</p>
            <button onClick={() => navigate("/hotels")} className="mt-8 rounded-2xl bg-slate-900 px-8 py-4 font-black text-white transition hover:bg-blue-600">
              Explore Travel Options
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredBookings.map((booking, index) => {
              const expanded = expandedId === booking.id;
              return (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-sm"
                >
                  <div className="grid gap-6 p-6 md:grid-cols-[1.5fr,1fr,auto] md:items-center">
                    <div className="flex items-start gap-4">
                      <div className="rounded-2xl bg-slate-50 p-4 text-blue-600">{getIcon(booking.type)}</div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">{booking.type}</span>
                          <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] ${booking.status === "Cancelled" ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"}`}>
                            {booking.status}
                          </span>
                        </div>
                        <h2 className="mt-3 text-xl font-black text-slate-900">{booking.title}</h2>
                        <div className="mt-3 flex flex-wrap gap-4 text-sm font-bold text-slate-500">
                          <span className="flex items-center gap-1.5"><Calendar size={14} /> {booking.travelDateLabel}</span>
                          <span className="flex items-center gap-1.5"><MapPin size={14} /> {booking.location}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-1">
                      <Metric label="Booking Code" value={booking.bookingCode} />
                      <Metric label="Amount" value={formatCurrency(booking.totalAmount)} />
                    </div>

                    <div className="flex flex-wrap gap-3 md:justify-end">
                      <button onClick={() => downloadBookingInvoice(booking)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-black text-slate-700 transition hover:border-blue-600 hover:text-blue-600">
                        <span className="flex items-center gap-2"><Download size={16} /> Bill</span>
                      </button>
                      <button onClick={() => setExpandedId(expanded ? null : booking.id)} className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-black text-white transition hover:bg-blue-600">
                        <span className="flex items-center gap-2">{expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />} Details</span>
                      </button>
                    </div>
                  </div>

                  {expanded && (
                    <div className="border-t border-slate-100 bg-slate-50 p-6">
                      <div className="grid gap-6 lg:grid-cols-12">
                        <div className="space-y-6 lg:col-span-5">
                          <DetailCard title="Billing Details">
                            <DetailLine label="Name" value={booking.billing?.name} />
                            <DetailLine label="Email" value={booking.billing?.email} />
                            <DetailLine label="Phone" value={booking.billing?.phone} />
                            <DetailLine label="Payment" value={booking.paymentStatus} />
                          </DetailCard>

                          <DetailCard title="Policy">
                            <p className="text-sm font-medium text-slate-600">{booking.policy?.summary}</p>
                            <div className="mt-3 space-y-2">
                              {(booking.policy?.points || []).map((point) => (
                                <p key={point} className="text-sm text-slate-500">• {point}</p>
                              ))}
                            </div>
                          </DetailCard>
                        </div>

                        <div className="space-y-6 lg:col-span-4">
                          <DetailCard title="Booking Updates">
                            <div className="space-y-4">
                              {(booking.updates || []).map((update) => (
                                <div key={update.id} className="rounded-2xl bg-white p-4">
                                  <p className="text-sm font-black text-slate-900">{update.title}</p>
                                  <p className="mt-1 text-sm text-slate-500">{update.description}</p>
                                  <p className="mt-2 text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">{new Date(update.time).toLocaleString("en-IN")}</p>
                                </div>
                              ))}
                            </div>
                          </DetailCard>

                          <DetailCard title="Notifications">
                            <div className="space-y-3">
                              {(booking.notifications || []).map((item) => (
                                <div key={item.id} className="flex items-center justify-between rounded-2xl bg-white px-4 py-3">
                                  <div className="flex items-center gap-3">
                                    <BellRing size={16} className="text-blue-600" />
                                    <div>
                                      <p className="text-sm font-black text-slate-900">{item.channel}</p>
                                      <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">{item.recipient}</p>
                                    </div>
                                  </div>
                                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">{item.status}</span>
                                </div>
                              ))}
                            </div>
                          </DetailCard>
                        </div>

                        <div className="space-y-6 lg:col-span-3">
                          <DetailCard title="Included in Bill">
                            <div className="space-y-3">
                              {(booking.invoice?.items || []).map((item, itemIndex) => (
                                <div key={`${item.label}-${itemIndex}`} className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-700">
                                  <span>{item.label} x{item.quantity}</span>
                                  <span>{formatCurrency(item.amount)}</span>
                                </div>
                              ))}
                            </div>
                            <div className="mt-4 border-t border-dashed border-slate-200 pt-4">
                              <div className="flex items-center justify-between text-lg font-black text-slate-900">
                                <span>Total</span>
                                <span>{formatCurrency(booking.totalAmount)}</span>
                              </div>
                            </div>
                          </DetailCard>

                          <button
                            onClick={() => handleCancel(booking.id)}
                            disabled={booking.status === "Cancelled"}
                            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 px-4 py-4 text-sm font-black text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={16} /> {booking.status === "Cancelled" ? "Already Cancelled" : "Cancel Booking"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function getIcon(type) {
  if (type === "Bus") return <Bus size={24} />;
  if (type === "Cab") return <Car size={24} />;
  if (type === "Package") return <Package2 size={24} />;
  if (type === "Adventure") return <Mountain size={24} />;
  return <Hotel size={24} />;
}

function Metric({ label, value }) {
  return (
    <div>
      <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">{label}</p>
      <p className="mt-2 text-lg font-black text-slate-900">{value}</p>
    </div>
  );
}

function DetailCard({ title, children }) {
  return (
    <div className="rounded-[1.5rem] border border-slate-100 bg-white p-5">
      <h3 className="text-lg font-black text-slate-900">{title}</h3>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function DetailLine({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 py-3 text-sm last:border-b-0">
      <span className="font-bold text-slate-500">{label}</span>
      <span className="font-black text-slate-900">{value || "-"}</span>
    </div>
  );
}

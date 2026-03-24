import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  BellRing,
  Calendar,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Download,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Ticket,
  User,
} from "lucide-react";
import { createBooking } from "../services/bookingService";
import { useBooking } from "../context/BookingContext";
import { useAuth } from "../context/AuthContext";
import { downloadBookingInvoice, formatCurrency } from "../utils/invoice";

const paymentLabels = {
  upi: "UPI",
  card: "Card",
  hotel: "Pay on arrival",
};

export default function Booking() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addBooking } = useBooking();
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedBooking, setCompletedBooking] = useState(null);
  const [form, setForm] = useState({
    travelerName: user?.name || "",
    travelerEmail: user?.email || "",
    travelerPhone: user?.phone || "",
    billingName: user?.name || "",
    billingEmail: user?.email || "",
    billingPhone: user?.phone || "",
    billingAddress: "Nilgiris, Tamil Nadu",
  });

  const draft = useMemo(() => state || null, [state]);

  useEffect(() => {
    if (!draft) return;
    setForm((current) => ({
      ...current,
      travelerName: draft.travelerName || current.travelerName,
      travelerEmail: draft.travelerEmail || current.travelerEmail,
      travelerPhone: draft.travelerPhone || current.travelerPhone,
      billingName: draft.billingName || current.billingName || draft.travelerName || "",
      billingEmail: draft.billingEmail || current.billingEmail || draft.travelerEmail || "",
      billingPhone: draft.billingPhone || current.billingPhone || draft.travelerPhone || "",
    }));
  }, [draft]);

  if (!draft) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] px-6 py-20">
        <div className="mx-auto max-w-3xl rounded-[2rem] border border-slate-100 bg-white p-12 text-center">
          <h1 className="text-3xl font-black text-slate-900">Billing details unavailable</h1>
          <p className="mt-3 text-slate-500">Start from a booking flow to continue to payment.</p>
          <button onClick={() => navigate("/")} className="mt-8 rounded-2xl bg-slate-900 px-8 py-4 font-black text-white transition hover:bg-blue-600">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const amount = Number(draft.totalAmount || draft.total || 0);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const validate = () => {
    if (!form.travelerName || !form.travelerEmail || !form.travelerPhone) {
      return "Complete traveler details before payment.";
    }
    if (!form.billingName || !form.billingEmail || !form.billingPhone) {
      return "Complete billing details before payment.";
    }
    return "";
  };

  const handleConfirm = async () => {
    const validationError = validate();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await createBooking({
        ...draft,
        ...form,
        paymentMethod,
        totalAmount: amount,
      });

      addBooking(response.data);
      setCompletedBooking(response.data);
      toast.success("Payment completed and booking confirmed.");
    } catch (error) {
      toast.error(error.response?.data?.error || "Unable to complete booking.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (completedBooking) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] px-6 py-16">
        <div className="mx-auto max-w-4xl rounded-[2.5rem] border border-slate-100 bg-white p-10 shadow-sm">
          <div className="mb-8 flex items-center gap-4">
            <div className="rounded-full bg-emerald-100 p-4 text-emerald-600">
              <CheckCircle2 size={36} />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.25em] text-emerald-600">Payment Successful</p>
              <h1 className="text-3xl font-black text-slate-900">{completedBooking.title}</h1>
              <p className="text-slate-500">Booking code {completedBooking.bookingCode}</p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <InfoTile icon={<Ticket size={18} />} label="Booking Type" value={completedBooking.type} />
            <InfoTile icon={<Calendar size={18} />} label="Travel Date" value={completedBooking.travelDateLabel} />
            <InfoTile icon={<MapPin size={18} />} label="Location" value={completedBooking.location} />
            <InfoTile icon={<CreditCard size={18} />} label="Amount Paid" value={formatCurrency(completedBooking.totalAmount)} />
          </div>

          <div className="mt-8 rounded-[2rem] border border-blue-100 bg-blue-50/50 p-6">
            <h2 className="text-lg font-black text-slate-900">Notifications Sent</h2>
            <div className="mt-4 space-y-3">
              {completedBooking.notifications?.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-2xl bg-white px-4 py-3">
                  <div className="flex items-center gap-3">
                    {item.channel === "SMS" ? <Phone size={16} className="text-blue-600" /> : <Mail size={16} className="text-blue-600" />}
                    <div>
                      <p className="text-sm font-black text-slate-900">{item.channel}</p>
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{item.recipient}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-600">{item.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <button onClick={() => downloadBookingInvoice(completedBooking)} className="flex flex-1 items-center justify-center gap-3 rounded-2xl bg-slate-900 px-6 py-4 font-black text-white transition hover:bg-blue-600">
              <Download size={18} /> Download Bill
            </button>
            <button onClick={() => navigate("/my-bookings")} className="flex flex-1 items-center justify-center gap-3 rounded-2xl border border-slate-200 px-6 py-4 font-black text-slate-900 transition hover:border-blue-600 hover:text-blue-600">
              Manage Bookings <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-16">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <button onClick={() => navigate(-1)} className="mb-8 flex items-center gap-2 text-sm font-black text-slate-500 transition hover:text-blue-600">
          <ArrowLeft size={16} /> Back
        </button>

        <div className="mb-8">
          <p className="text-[11px] font-black uppercase tracking-[0.3em] text-blue-600">Billing & Payment</p>
          <h1 className="mt-2 text-4xl font-black text-slate-900">Complete your booking</h1>
          <p className="mt-2 text-slate-500">Payment, invoice, booking updates, SMS, and email confirmation are handled in one flow.</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <SectionCard title="Traveler details" icon={<User size={20} />}>
              <div className="grid gap-4 md:grid-cols-2">
                <Input name="travelerName" value={form.travelerName} onChange={handleChange} placeholder="Traveler name" />
                <Input name="travelerPhone" value={form.travelerPhone} onChange={handleChange} placeholder="Mobile number" />
                <div className="md:col-span-2">
                  <Input name="travelerEmail" value={form.travelerEmail} onChange={handleChange} placeholder="Email address" type="email" />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Billing details" icon={<CreditCard size={20} />}>
              <div className="grid gap-4 md:grid-cols-2">
                <Input name="billingName" value={form.billingName} onChange={handleChange} placeholder="Billing name" />
                <Input name="billingPhone" value={form.billingPhone} onChange={handleChange} placeholder="Billing mobile" />
                <div className="md:col-span-2">
                  <Input name="billingEmail" value={form.billingEmail} onChange={handleChange} placeholder="Billing email" type="email" />
                </div>
                <div className="md:col-span-2">
                  <Input name="billingAddress" value={form.billingAddress} onChange={handleChange} placeholder="Billing address" />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Payment method" icon={<ShieldCheck size={20} />}>
              <div className="grid gap-3 md:grid-cols-3">
                {Object.entries(paymentLabels).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setPaymentMethod(key)}
                    className={`rounded-2xl border px-4 py-5 text-left transition ${
                      paymentMethod === key ? "border-blue-600 bg-blue-50" : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <p className="text-sm font-black text-slate-900">{label}</p>
                    <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-slate-400">Secure billing</p>
                  </button>
                ))}
              </div>
            </SectionCard>
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-28 overflow-hidden rounded-[2.5rem] bg-slate-900 text-white shadow-2xl shadow-blue-900/20">
              <div className="p-8">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-300">{draft.type || "Booking"} Summary</p>
                <h2 className="mt-3 text-3xl font-black">{draft.title || draft.hotelTitle}</h2>
                <p className="mt-2 text-sm font-bold text-white/70">{draft.location || "Nilgiris"}</p>

                <div className="mt-8 space-y-4 rounded-[2rem] bg-white/5 p-6">
                  <SummaryRow label="Travel date" value={draft.travelDateLabel || draft.date || `${draft.checkIn || ""} ${draft.checkOut ? `- ${draft.checkOut}` : ""}`.trim()} />
                  <SummaryRow label="Travelers" value={String(draft.travelers || draft.guests || draft.passengers || 1)} />
                  <SummaryRow label="Billing channel" value={paymentLabels[paymentMethod]} />
                  <SummaryRow label="Total amount" value={formatCurrency(amount)} accent />
                </div>

                <div className="mt-8 rounded-[2rem] bg-amber-50 p-5 text-slate-900">
                  <div className="flex items-center gap-2">
                    <BellRing size={18} className="text-amber-600" />
                    <p className="text-sm font-black">Post-payment actions</p>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    <li>Bill download becomes available immediately.</li>
                    <li>SMS confirmation is sent to the billing mobile number.</li>
                    <li>Email confirmation is sent to the billing email address.</li>
                  </ul>
                </div>
              </div>

              <div className="border-t border-white/10 px-8 py-6">
                <button onClick={handleConfirm} disabled={isSubmitting} className="flex w-full items-center justify-center gap-3 rounded-2xl bg-blue-600 py-4 text-lg font-black transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-70">
                  {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <CreditCard size={18} />}
                  {isSubmitting ? "Processing payment..." : "Pay & Confirm"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionCard({ title, icon, children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-[2.5rem] border border-slate-100 bg-white p-8 shadow-sm">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-2xl bg-blue-50 p-3 text-blue-600">{icon}</div>
        <h2 className="text-2xl font-black text-slate-900">{title}</h2>
      </div>
      {children}
    </motion.div>
  );
}

function Input({ name, value, onChange, placeholder, type = "text" }) {
  return (
    <input
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 font-bold text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white"
    />
  );
}

function SummaryRow({ label, value, accent = false }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm font-bold text-white/70">{label}</span>
      <span className={`text-right font-black ${accent ? "text-2xl text-white" : "text-white"}`}>{value}</span>
    </div>
  );
}

function InfoTile({ icon, label, value }) {
  return (
    <div className="rounded-[1.5rem] border border-slate-100 bg-slate-50 p-5">
      <div className="flex items-center gap-2 text-blue-600">
        {icon}
        <span className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">{label}</span>
      </div>
      <p className="mt-3 text-lg font-black text-slate-900">{value}</p>
    </div>
  );
}

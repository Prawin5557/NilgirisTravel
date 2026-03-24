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
  const [currentStep, setCurrentStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedBooking, setCompletedBooking] = useState(null);
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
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

  const steps = [
    { id: 1, title: "Traveler Details", icon: User },
    { id: 2, title: "Billing & Payment", icon: CreditCard },
    { id: 3, title: "Confirmation", icon: CheckCircle2 },
  ];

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

  const applyCoupon = () => {
    if (couponCode.toUpperCase() === "NILGIRIS20") {
      setDiscount(0.2);
      toast.success("Coupon applied! 20% discount added.");
    } else {
      setDiscount(0);
      toast.error("Invalid coupon code.");
    }
  };

  const amount = Number(draft?.totalAmount || draft?.total || 0);
  const discountedAmount = amount * (1 - discount);
  const finalAmount = Math.max(0, discountedAmount);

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
      const createdBooking = await createBooking({
        ...draft,
        ...form,
        paymentMethod,
        totalAmount: finalAmount * 1.18, // Include taxes
        discount: discount * 100,
      });

      addBooking(createdBooking);
      setCompletedBooking(createdBooking);
      toast.success("Payment completed and booking confirmed.");
    } catch (error) {
      const errMessage = error?.message || error?.response?.data?.error || "Unable to complete booking.";
      toast.error(errMessage);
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 pb-16">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <button onClick={() => navigate(-1)} className="mb-8 flex items-center gap-2 text-sm font-black text-slate-500 transition hover:text-[#0EA5E9]">
          <ArrowLeft size={16} /> Back
        </button>

        <div className="mb-8">
          <p className="text-xs font-black uppercase tracking-widest text-[#0EA5E9]">Secure Booking</p>
          <h1 className="mt-2 text-4xl font-black text-slate-900">Complete your reservation</h1>
          <p className="mt-2 text-slate-600">Multi-step booking with instant confirmation and premium support</p>
        </div>

        {/* Step Indicator */}
        <div className="mb-12 flex items-center justify-center">
          <div className="flex items-center gap-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              return (
                <div key={step.id} className="flex items-center gap-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={`flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all ${
                      isCompleted
                        ? 'border-[#0EA5E9] bg-[#0EA5E9] text-white'
                        : isActive
                        ? 'border-[#0EA5E9] bg-white text-[#0EA5E9] shadow-lg'
                        : 'border-slate-300 bg-white text-slate-400'
                    }`}
                  >
                    <Icon size={20} />
                  </motion.div>
                  <div className={`hidden text-sm font-black sm:block ${isActive ? 'text-[#0EA5E9]' : 'text-slate-500'}`}>
                    {step.title}
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`h-0.5 w-16 ${isCompleted ? 'bg-[#0EA5E9]' : 'bg-slate-300'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            {currentStep === 1 && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                <SectionCard title="Traveler Information" icon={<User size={20} />}>
                  <div className="grid gap-6 md:grid-cols-2">
                    <FloatingInput
                      name="travelerName"
                      value={form.travelerName}
                      onChange={handleChange}
                      placeholder="Full Name"
                      required
                    />
                    <FloatingInput
                      name="travelerPhone"
                      value={form.travelerPhone}
                      onChange={handleChange}
                      placeholder="Mobile Number"
                      type="tel"
                      required
                    />
                    <div className="md:col-span-2">
                      <FloatingInput
                        name="travelerEmail"
                        value={form.travelerEmail}
                        onChange={handleChange}
                        placeholder="Email Address"
                        type="email"
                        required
                      />
                    </div>
                  </div>
                  <div className="mt-8 flex justify-end">
                    <button
                      onClick={() => setCurrentStep(2)}
                      disabled={!form.travelerName || !form.travelerEmail || !form.travelerPhone}
                      className="btn-premium disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                      Continue to Billing
                    </button>
                  </div>
                </SectionCard>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                <SectionCard title="Billing & Payment Details" icon={<CreditCard size={20} />}>
                  <div className="grid gap-6 md:grid-cols-2">
                    <FloatingInput
                      name="billingName"
                      value={form.billingName}
                      onChange={handleChange}
                      placeholder="Billing Name"
                      required
                    />
                    <FloatingInput
                      name="billingPhone"
                      value={form.billingPhone}
                      onChange={handleChange}
                      placeholder="Billing Mobile"
                      type="tel"
                      required
                    />
                    <div className="md:col-span-2">
                      <FloatingInput
                        name="billingEmail"
                        value={form.billingEmail}
                        onChange={handleChange}
                        placeholder="Billing Email"
                        type="email"
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <FloatingInput
                        name="billingAddress"
                        value={form.billingAddress}
                        onChange={handleChange}
                        placeholder="Billing Address"
                        required
                      />
                    </div>
                  </div>

                  <div className="mt-8">
                    <h3 className="mb-4 text-lg font-black text-slate-800">Payment Method</h3>
                    <div className="grid gap-4 md:grid-cols-3">
                      {Object.entries(paymentLabels).map(([key, label]) => (
                        <motion.button
                          key={key}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setPaymentMethod(key)}
                          className={`rounded-2xl border-2 p-6 text-left transition-all ${
                            paymentMethod === key
                              ? "border-[#0EA5E9] bg-gradient-to-r from-[#0EA5E9]/10 to-[#6366F1]/10 shadow-lg"
                              : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
                          }`}
                        >
                          <p className="text-lg font-black text-slate-900">{label}</p>
                          <p className="mt-1 text-sm font-bold text-slate-500">Secure & Instant</p>
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 flex items-center justify-between">
                    <button
                      onClick={() => setCurrentStep(1)}
                      className="rounded-2xl border border-slate-200 px-8 py-4 font-black text-slate-600 transition hover:border-slate-300"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setCurrentStep(3)}
                      disabled={!form.billingName || !form.billingEmail || !form.billingPhone}
                      className="btn-premium disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                      Review & Pay
                    </button>
                  </div>
                </SectionCard>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                <SectionCard title="Review & Confirm" icon={<CheckCircle2 size={20} />}>
                  <div className="space-y-6">
                    <div className="rounded-2xl bg-slate-50 p-6">
                      <h4 className="mb-4 text-lg font-black text-slate-800">Booking Summary</h4>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-600">Service:</span>
                          <span className="font-black text-slate-900">{draft.title}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">Location:</span>
                          <span className="font-black text-slate-900">{draft.location}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">Travel Date:</span>
                          <span className="font-black text-slate-900">{draft.travelDateLabel}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">Travelers:</span>
                          <span className="font-black text-slate-900">{draft.travelers || draft.guests || draft.passengers || 1}</span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-gradient-to-r from-[#F59E0B]/10 to-[#F59E0B]/5 p-6">
                      <h4 className="mb-4 text-lg font-black text-slate-800">Have a Coupon?</h4>
                      <div className="flex gap-3">
                        <input
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="Enter coupon code"
                          className="flex-1 rounded-xl border border-slate-200 px-4 py-3 font-bold text-slate-900 outline-none transition focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/20"
                        />
                        <button
                          onClick={applyCoupon}
                          className="rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#F59E0B]/80 px-6 py-3 font-black text-white transition hover:scale-105"
                        >
                          Apply
                        </button>
                      </div>
                      <p className="mt-2 text-xs text-slate-500">Try "NILGIRIS20" for 20% off</p>
                    </div>
                  </div>

                  <div className="mt-8 flex items-center justify-between">
                    <button
                      onClick={() => setCurrentStep(2)}
                      className="rounded-2xl border border-slate-200 px-8 py-4 font-black text-slate-600 transition hover:border-slate-300"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleConfirm}
                      disabled={isSubmitting}
                      className="rounded-2xl bg-gradient-to-r from-[#F59E0B] to-[#F59E0B]/80 px-8 py-4 font-black text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center gap-2">
                          <Loader2 size={18} className="animate-spin" />
                          Processing...
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <CreditCard size={18} />
                          Pay {formatCurrency(finalAmount)}
                        </div>
                      )}
                    </button>
                  </div>
                </SectionCard>
              </motion.div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-28 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white shadow-2xl">
              <div className="relative p-8">
                <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#6366F1] opacity-20 blur-2xl" />
                <div className="absolute -left-8 -bottom-8 h-24 w-24 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F59E0B] opacity-20 blur-2xl" />
                <p className="relative text-xs font-black uppercase tracking-widest text-[#0EA5E9]">{draft.type || "Booking"} Summary</p>
                <h2 className="relative mt-3 text-3xl font-black">{draft.title || draft.hotelTitle}</h2>
                <p className="relative mt-2 text-sm font-bold text-white/70">{draft.location || "Nilgiris"}</p>

                <div className="relative mt-8 space-y-4 rounded-2xl bg-white/5 p-6 backdrop-blur-sm">
                  <SummaryRow label="Travel date" value={draft.travelDateLabel || draft.date || `${draft.checkIn || ""} ${draft.checkOut ? `- ${draft.checkOut}` : ""}`.trim()} />
                  <SummaryRow label="Travelers" value={String(draft.travelers || draft.guests || draft.passengers || 1)} />
                  <SummaryRow label="Payment method" value={paymentLabels[paymentMethod]} />
                </div>

                <div className="relative mt-8 rounded-2xl bg-gradient-to-r from-white/10 to-white/5 p-6 backdrop-blur-sm">
                  <h3 className="mb-4 text-lg font-black text-white">Price Breakdown</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-white/70">Base amount</span>
                      <span className="font-black text-white">{formatCurrency(amount)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-[#F59E0B]">Discount ({(discount * 100).toFixed(0)}%)</span>
                        <span className="font-black text-[#F59E0B]">-{formatCurrency(amount * discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-white/70">Taxes & fees</span>
                      <span className="font-black text-white">{formatCurrency(finalAmount * 0.18)}</span>
                    </div>
                    <div className="border-t border-white/10 pt-3">
                      <div className="flex justify-between text-lg font-black">
                        <span className="text-white">Total payable</span>
                        <span className="text-[#0EA5E9]">{formatCurrency(finalAmount * 1.18)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative mt-8 rounded-2xl bg-gradient-to-r from-[#F59E0B]/10 to-[#F59E0B]/5 p-5 backdrop-blur-sm">
                  <div className="flex items-center gap-2">
                    <BellRing size={18} className="text-[#F59E0B]" />
                    <p className="text-sm font-black text-white">Post-booking benefits</p>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-white/80">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-[#F59E0B]" />
                      <span>Instant invoice download</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-[#F59E0B]" />
                      <span>SMS confirmation to mobile</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-[#F59E0B]" />
                      <span>Email confirmation with details</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-[#F59E0B]" />
                      <span>24/7 customer support</span>
                    </li>
                  </ul>
                </div>
              </div>

              {currentStep === 3 && (
                <div className="border-t border-white/10 px-8 py-6">
                  <button
                    onClick={handleConfirm}
                    disabled={isSubmitting}
                    className="btn-premium-gold w-full flex items-center justify-center gap-3 text-lg disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Processing payment...
                      </>
                    ) : (
                      <>
                        <CreditCard size={18} />
                        Pay {formatCurrency(finalAmount * 1.18)} & Confirm
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionCard({ title, icon, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-3xl border border-slate-200/50 bg-white shadow-lg ring-1 ring-slate-200/50"
    >
      <div className="p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-2xl bg-gradient-to-r from-[#0EA5E9]/10 to-[#6366F1]/10 p-3">
            <div className="text-[#0EA5E9]">{icon}</div>
          </div>
          <h2 className="text-2xl font-black text-slate-900">{title}</h2>
        </div>
        {children}
      </div>
    </motion.div>
  );
}

function FloatingInput({ name, value, onChange, placeholder, type = "text", required = false }) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="input-premium-floating">
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(value.length > 0)}
        required={required}
        className="input-premium-floating"
      />
      <label className="input-premium-floating label">
        {placeholder} {required && <span className="text-red-500">*</span>}
      </label>
    </div>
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

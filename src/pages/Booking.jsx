import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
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
  Receipt,
  BadgePercent,
  Clock,
  Car,
  Hotel,
  Zap
} from "lucide-react";

// Services & Utils Wiring
import { createBooking } from "../services/bookingService";
import { useBooking } from "../context/BookingContext";
import { useAuth } from "../context/AuthContext";
import { downloadBookingInvoice, formatCurrency } from "../utils/invoice";
import { validators } from "../utils/validators";

const paymentMethods = [
  { id: "upi", label: "UPI / Google Pay", desc: "Instant Verification", icon: <Zap size={18} className="text-orange-500" /> },
  { id: "card", label: "Debit / Credit Card", desc: "Secure 256-bit Gate", icon: <CreditCard size={18} className="text-blue-500" /> },
  { id: "arrival", label: "Pay on Arrival", desc: "Pay at Property/Driver", icon: <Clock size={18} className="text-emerald-500" /> },
];

export default function Booking() {
  const { state: draft } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addBooking } = useBooking();

  // 1. STATE MANAGEMENT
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
    billingAddress: "Nilgiris, Tamil Nadu",
  });

  // 2. SAFETY WIRING: Prevent direct access without data
  useEffect(() => {
    if (!draft) {
      toast.error("Booking session expired. Please restart your search.");
      navigate("/");
    }
  }, [draft, navigate]);

  // 3. FINANCIAL CALCULATIONS
  const stats = useMemo(() => {
    const base = Number(draft?.totalAmount || 0);
    const tax = base * 0.18; // Standard 18% GST
    const disc = base * discount;
    const total = base + tax - disc;
    return { base, tax, disc, total };
  }, [draft, discount]);

  // 4. ACTION HANDLERS
  const handleApplyCoupon = () => {
    if (couponCode.toUpperCase() === "NILGIRIS20") {
      setDiscount(0.20);
      toast.success("Promo Applied!", { description: "20% discount added to your total." });
    } else {
      setDiscount(0);
      toast.error("Invalid Promo Code");
    }
  };

  const validateAndProceed = () => {
    const nameCheck = validators.name(form.travelerName);
    const emailCheck = validators.email(form.travelerEmail);
    const phoneCheck = validators.phone(form.travelerPhone);

    if (!nameCheck.valid) return toast.error(nameCheck.message);
    if (!emailCheck.valid) return toast.error(emailCheck.message);
    if (!phoneCheck.valid) return toast.error(phoneCheck.message);

    setCurrentStep(2);
    window.scrollTo(0, 0);
  };

  const handleFinalConfirm = async () => {
    setIsSubmitting(true);
    try {
      const payload = {
        ...draft,
        ...form,
        paymentMethod,
        finalAmount: stats.total,
        bookingCode: `NTX-${Math.floor(100000 + Math.random() * 900000)}`,
        status: "Confirmed",
        createdAt: new Date().toISOString()
      };

      const response = await createBooking(payload);
      addBooking(response);
      setCompletedBooking(response);
      toast.success("Booking Secured!", { description: "Your mountain escape is confirmed." });
    } catch (err) {
      toast.error("Transaction failed", { description: "Please try another payment method." });
    } finally {
      setIsSubmitting(false);
    }
  };

  // SUCCESS VIEW WIRING
  if (completedBooking) return <SuccessScreen booking={completedBooking} navigate={navigate} />;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      
      {/* MASTER HEADER */}
      <div className="bg-slate-900 pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -mr-20 -mt-20" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-end gap-8 relative z-10">
          <div>
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-blue-400 font-bold mb-4 hover:text-white transition-all">
              <ArrowLeft size={18} /> Modify Selection
            </button>
            <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight">Checkout</h1>
            <p className="text-slate-400 mt-2 text-lg">Finalize your Nilgiris experience.</p>
          </div>
          
          <div className="flex items-center gap-3 bg-white/5 p-2 rounded-2xl border border-white/10 backdrop-blur-md">
            <ProgressPill num={1} label="Traveler" active={currentStep >= 1} />
            <div className="w-6 h-px bg-white/20" />
            <ProgressPill num={2} label="Confirm" active={currentStep >= 2} />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 -mt-10">
        <div className="grid lg:grid-cols-12 gap-10">
          
          {/* LEFT: STEP-BY-STEP FORMS */}
          <div className="lg:col-span-8 space-y-8">
            <AnimatePresence mode="wait">
              {currentStep === 1 ? (
                <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                  <div className="bg-white rounded-[2.5rem] p-8 md:p-12 border border-slate-100 shadow-xl shadow-slate-200/50">
                    <div className="flex items-center gap-4 mb-10">
                       <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-lg shadow-blue-200"><User size={24} /></div>
                       <div>
                         <h2 className="text-2xl font-black text-slate-900 leading-none">Traveler Information</h2>
                         <p className="text-slate-400 text-sm mt-1">Details for booking confirmation and local entry permits.</p>
                       </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <InputBlock label="Primary Guest Name" name="travelerName" value={form.travelerName} onChange={e => setForm({...form, travelerName: e.target.value})} placeholder="As per Govt ID" />
                      <InputBlock label="Mobile Number" name="travelerPhone" type="tel" value={form.travelerPhone} onChange={e => setForm({...form, travelerPhone: e.target.value})} placeholder="10-digit mobile" />
                      <div className="md:col-span-2">
                        <InputBlock label="Email Address" name="travelerEmail" type="email" value={form.travelerEmail} onChange={e => setForm({...form, travelerEmail: e.target.value})} placeholder="yourname@domain.com" />
                      </div>
                    </div>

                    <div className="mt-12 flex justify-end">
                      <button 
                        onClick={validateAndProceed}
                        className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-black flex items-center gap-3 hover:bg-blue-600 transition-all shadow-xl active:scale-95 group"
                      >
                        CONTINUE TO PAYMENT <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="bg-white rounded-[2.5rem] p-8 md:p-12 border border-slate-100 shadow-xl shadow-slate-200/50">
                    <div className="flex items-center gap-4 mb-10">
                       <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-lg shadow-blue-200"><CreditCard size={24} /></div>
                       <div>
                         <h2 className="text-2xl font-black text-slate-900 leading-none">Confirm & Pay</h2>
                         <p className="text-slate-400 text-sm mt-1">Select your preferred gateway and complete the dues.</p>
                       </div>
                    </div>

                    <div className="grid gap-4 mb-12">
                      {paymentMethods.map(m => (
                        <button 
                          key={m.id}
                          onClick={() => setPaymentMethod(m.id)}
                          className={`flex items-center justify-between p-6 rounded-3xl border-2 transition-all ${paymentMethod === m.id ? 'border-blue-600 bg-blue-50/40' : 'border-slate-100 bg-white hover:border-slate-200'}`}
                        >
                          <div className="flex items-center gap-5 text-left">
                             <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === m.id ? 'border-blue-600' : 'border-slate-300'}`}>
                               {paymentMethod === m.id && <div className="w-3 h-3 bg-blue-600 rounded-full" />}
                             </div>
                             <div>
                               <p className="font-black text-slate-900 flex items-center gap-2">{m.label} {m.icon}</p>
                               <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{m.desc}</p>
                             </div>
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="bg-blue-50 p-6 rounded-[2.5rem] border border-blue-100 flex flex-col md:flex-row items-center gap-4 mb-12">
                       <div className="bg-blue-600/10 p-3 rounded-2xl text-blue-600"><BadgePercent size={24} /></div>
                       <div className="flex-1 text-center md:text-left">
                          <p className="text-xs font-black text-blue-600 uppercase tracking-widest">Apply Promo Code</p>
                          <div className="flex gap-2 mt-2">
                             <input 
                              type="text" placeholder="e.g. NILGIRIS20" value={couponCode} onChange={e => setCouponCode(e.target.value)}
                              className="flex-1 bg-white border border-blue-200 px-4 py-3 rounded-xl font-bold text-sm outline-none focus:border-blue-500"
                             />
                             <button onClick={handleApplyCoupon} className="bg-blue-600 text-white px-6 rounded-xl font-black text-xs">APPLY</button>
                          </div>
                       </div>
                    </div>

                    <div className="flex justify-between items-center pt-8 border-t border-slate-100">
                      <button onClick={() => setCurrentStep(1)} className="text-slate-400 font-black hover:text-slate-900 transition-colors uppercase text-xs tracking-widest">Back</button>
                      <button 
                        onClick={handleFinalConfirm}
                        disabled={isSubmitting}
                        className="bg-blue-600 text-white px-10 py-5 rounded-2xl font-black flex items-center gap-3 hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 active:scale-95"
                      >
                        {isSubmitting ? <Loader2 className="animate-spin" /> : <ShieldCheck size={20} />}
                        CONFIRM & PAY {formatCurrency(stats.total)}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* RIGHT: DYNAMIC BILLING SIDEBAR (STICKY) */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl border border-white/5">
               <div className="flex items-center gap-3 mb-10 pb-6 border-b border-white/10">
                  <div className="bg-blue-600 p-2 rounded-lg"><Receipt size={20} /></div>
                  <h3 className="text-xl font-black tracking-tight">Booking Summary</h3>
               </div>

               <div className="space-y-8 mb-12">
                  <SummaryItem label="Experience" value={draft?.title} icon={<MapPin className="text-blue-500" size={16}/>} />
                  <SummaryItem label="Type" value={draft?.type || 'Travel'} icon={draft?.type === 'Cab' ? <Car size={16} className="text-blue-500" /> : <Hotel size={16} className="text-blue-500" />} />
                  <SummaryItem label="Travel Date" value={draft?.travelDateLabel || draft?.travelDate} icon={<Calendar className="text-blue-500" size={16}/>} />
                  <SummaryItem label="Quantity" value={draft?.travelers || draft?.guests || 1} icon={<User className="text-blue-500" size={16}/>} />
               </div>

               <div className="space-y-4 border-t border-white/10 pt-10">
                  <div className="flex justify-between text-sm text-slate-400 font-bold">
                    <span>Base Fare</span>
                    <span>{formatCurrency(stats.base)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-400 font-bold">
                    <span>Service Fee (GST 18%)</span>
                    <span>{formatCurrency(stats.tax)}</span>
                  </div>
                  {stats.disc > 0 && (
                    <div className="flex justify-between text-sm text-emerald-400 font-bold">
                      <span>Nilgiris Member Savings</span>
                      <span>-{formatCurrency(stats.disc)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-3xl font-black text-white pt-6 border-t border-white/10 mt-6">
                    <span>Total</span>
                    <span className="text-blue-400">{formatCurrency(stats.total)}</span>
                  </div>
               </div>

               <div className="mt-12 flex items-center gap-3 bg-white/5 p-4 rounded-2xl border border-white/10">
                  <ShieldCheck className="text-blue-500" size={18} />
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 leading-tight">
                    Secure 256-bit Encrypted Transaction Session
                  </p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- MASTER SUB-COMPONENTS ---

function ProgressPill({ num, label, active }) {
  return (
    <div className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${active ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500'}`}>
       <span className="text-xs font-black">{num}</span>
       <span className="text-[10px] font-black uppercase tracking-widest hidden md:inline">{label}</span>
    </div>
  );
}

function InputBlock({ label, name, value, onChange, placeholder, type = "text" }) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">{label}</label>
      <input 
        type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}
        className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-bold text-slate-900 outline-none focus:border-blue-600 focus:bg-white transition-all shadow-inner placeholder:text-slate-300"
      />
    </div>
  );
}

function SummaryItem({ label, value, icon }) {
  return (
    <div className="flex gap-4 group">
      <div className="mt-1 transition-transform group-hover:scale-110">{icon}</div>
      <div className="overflow-hidden">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-sm font-black text-white truncate">{value}</p>
      </div>
    </div>
  );
}

function SuccessScreen({ booking, navigate }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-w-xl w-full bg-white rounded-[3.5rem] p-10 md:p-16 text-center shadow-2xl border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500" />
        <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
           <CheckCircle2 size={48} />
        </div>
        <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight leading-none">Booking Confirmed!</h1>
        <p className="text-slate-500 font-medium mb-10 text-lg leading-relaxed">Your Nilgiris adventure starts soon. We've sent the digital ticket and tax invoice to <span className="text-blue-600 font-bold">{booking.travelerEmail}</span>.</p>
        
        <div className="bg-slate-50 rounded-3xl p-8 mb-10 text-left space-y-4 border border-slate-100">
           <div className="flex justify-between items-center">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Confirmation ID</span>
              <span className="text-sm font-black text-slate-900 bg-white px-3 py-1 rounded-lg border border-slate-100 shadow-sm">{booking.bookingCode}</span>
           </div>
           <div className="flex justify-between items-center border-t border-slate-200 pt-4">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Paid Amount (Incl. GST)</span>
              <span className="text-xl font-black text-blue-600">{formatCurrency(booking.finalAmount)}</span>
           </div>
        </div>

        <div className="grid gap-3">
           <button onClick={() => downloadBookingInvoice(booking)} className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-blue-600 transition-all shadow-xl active:scale-95 group">
             <Download size={20} className="group-hover:-translate-y-0.5 transition-transform" /> DOWNLOAD TAX INVOICE
           </button>
           <button onClick={() => navigate("/my-bookings")} className="w-full bg-transparent text-slate-400 py-4 rounded-2xl font-bold hover:text-blue-600 transition-colors uppercase text-xs tracking-widest">
             Manage in My Trips
           </button>
        </div>
      </motion.div>
    </div>
  );
}
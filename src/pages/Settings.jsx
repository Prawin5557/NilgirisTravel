import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, Lock, Bell, Shield, CreditCard, 
  ChevronRight, Camera, Mail, Phone, 
  MapPin, LogOut, CheckCircle2, ShieldCheck, 
  Trash2, Plus, Zap, AlertCircle
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { validators } from "../utils/validators";
import { toast } from "sonner";

export default function Settings() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);

  const navItems = [
    { id: 'profile', icon: <User />, title: "Profile", desc: "Identity & Avatar" },
    { id: 'security', icon: <Lock />, title: "Security", desc: "Password & 2FA" },
    { id: 'payment', icon: <CreditCard />, title: "Payments", desc: "Cards & UPI" },
    { id: 'notifications', icon: <Bell />, title: "Notifications", desc: "Trip Alerts" },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 pt-24 md:pt-32">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* --- PAGE HEADER --- */}
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-[2px] bg-blue-600" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600">Account Dashboard</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Preferences</h1>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* --- SIDEBAR NAVIGATION --- */}
          <aside className="lg:col-span-4 sticky top-32">
            <div className="bg-white rounded-[2.5rem] p-4 shadow-sm border border-slate-100 overflow-hidden">
              <div className="px-4 py-6 border-b border-slate-50 mb-4">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black">
                      {user?.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-900">{user?.name}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{user?.role || 'Traveler'}</p>
                    </div>
                 </div>
              </div>

              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 group z-10`}
                >
                  <div className={`p-2.5 rounded-xl transition-all ${
                    activeTab === item.id ? "bg-blue-600 text-white shadow-lg shadow-blue-200" : "bg-slate-50 text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600"
                  }`}>
                    {React.cloneElement(item.icon, { size: 18 })}
                  </div>
                  <div className="text-left">
                    <p className={`text-sm font-black tracking-tight ${activeTab === item.id ? "text-slate-900" : "text-slate-500"}`}>
                      {item.title}
                    </p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-1">
                      {item.desc}
                    </p>
                  </div>

                  {activeTab === item.id && (
                    <motion.div 
                      layoutId="sidebarPill"
                      className="absolute inset-0 bg-blue-50/50 border border-blue-100/50 rounded-2xl -z-10"
                    />
                  )}
                </button>
              ))}

              <div className="h-px bg-slate-50 my-4 mx-4" />
              
              <button 
                onClick={logout}
                className="w-full flex items-center gap-4 p-4 rounded-2xl text-rose-500 hover:bg-rose-50 transition-colors group"
              >
                <div className="p-2.5 rounded-xl bg-rose-50 text-rose-400 group-hover:bg-rose-500 group-hover:text-white transition-all">
                  <LogOut size={18}/>
                </div>
                <span className="text-sm font-black">Sign Out</span>
              </button>
            </div>
          </aside>

          {/* --- MAIN CONTENT WIRING --- */}
          <main className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="bg-white rounded-[2.5rem] md:rounded-[3rem] p-8 md:p-12 shadow-xl shadow-blue-900/5 border border-white"
              >
                {activeTab === 'profile' && <ProfileTab user={user} />}
                {activeTab === 'security' && <SecurityTab />}
                {activeTab === 'payment' && <PaymentTab />}
                {activeTab === 'notifications' && <NotificationTab />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
}

// --- TAB 1: PROFILE WIRING ---
function ProfileTab({ user }) {
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "9876543210",
    location: "Nilgiris, Tamil Nadu"
  });
  const fileInputRef = useRef(null);

  const handleUpdate = async (e) => {
    e.preventDefault();
    const nameCheck = validators.name(formData.name);
    const phoneCheck = validators.phone(formData.phone);

    if (!nameCheck.valid) return toast.error(nameCheck.message);
    if (!phoneCheck.valid) return toast.error(phoneCheck.message);

    toast.loading("Updating profile...");
    await new Promise(r => setTimeout(r, 1000));
    toast.dismiss();
    toast.success("Profile saved successfully");
  };

  return (
    <form onSubmit={handleUpdate} className="space-y-10">
      <div className="flex flex-col md:flex-row items-center gap-8 pb-10 border-b border-slate-50">
        <div className="relative group cursor-pointer" onClick={() => fileInputRef.current.click()}>
          <div className="w-28 h-28 rounded-[2.5rem] bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-4xl font-black text-white shadow-2xl group-hover:scale-105 transition-transform">
            {user?.name?.charAt(0)}
          </div>
          <div className="absolute inset-0 bg-black/20 rounded-[2.5rem] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
             <Camera className="text-white" size={24} />
          </div>
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" />
        </div>
        <div className="text-center md:text-left">
          <h2 className="text-2xl font-black text-slate-900">Personal Info</h2>
          <p className="text-slate-400 font-medium">Avatar, identity, and contact data.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <InputItem label="Full Name" value={formData.name} icon={<User />} onChange={v => setFormData({...formData, name: v})} />
        <InputItem label="Email Address" value={formData.email} icon={<Mail />} onChange={v => setFormData({...formData, email: v})} />
        <InputItem label="Phone Number" value={formData.phone} icon={<Phone />} onChange={v => setFormData({...formData, phone: v})} />
        <InputItem label="Preferred Location" value={formData.location} icon={<MapPin />} onChange={v => setFormData({...formData, location: v})} />
      </div>

      <div className="flex justify-end pt-6">
        <button type="submit" className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-sm hover:bg-blue-600 transition-all shadow-xl shadow-slate-200 active:scale-95">
          SAVE CHANGES
        </button>
      </div>
    </form>
  );
}

// --- TAB 2: SECURITY WIRING ---
function SecurityTab() {
  const [pass, setPass] = useState({ current: "", next: "", confirm: "" });

  const handlePassUpdate = (e) => {
    e.preventDefault();
    if (pass.next !== pass.confirm) return toast.error("New passwords do not match");
    if (pass.next.length < 6) return toast.error("Password too short");
    toast.success("Security credentials updated");
    setPass({ current: "", next: "", confirm: "" });
  };

  return (
    <div className="space-y-10">
       <div>
          <h2 className="text-2xl font-black text-slate-900">Security</h2>
          <p className="text-slate-400 font-medium">Update your password and 2FA settings.</p>
       </div>
       <form onSubmit={handlePassUpdate} className="space-y-6 max-w-md">
          <InputItem label="Current Password" type="password" value={pass.current} icon={<Lock />} onChange={v => setPass({...pass, current: v})} />
          <InputItem label="New Password" type="password" value={pass.next} icon={<ShieldCheck />} onChange={v => setPass({...pass, next: v})} />
          <InputItem label="Confirm New Password" type="password" value={pass.confirm} icon={<CheckCircle2 />} onChange={v => setPass({...pass, confirm: v})} />
          <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all">
            UPDATE PASSWORD
          </button>
       </form>
    </div>
  );
}

// --- TAB 3: PAYMENTS WIRING ---
function PaymentTab() {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
           <h2 className="text-2xl font-black text-slate-900">Saved Cards</h2>
           <p className="text-slate-400 font-medium">Fast checkout for Nilgiris stays.</p>
        </div>
        <button className="flex items-center gap-2 text-[10px] font-black uppercase text-blue-600 hover:underline">
          <Plus size={14} /> Add Card
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <CreditCardItem brand="Visa" last4="4421" expiry="12/28" />
        <CreditCardItem brand="Mastercard" last4="9012" expiry="08/27" />
      </div>

      <div className="bg-slate-50 border border-slate-100 p-6 rounded-[2rem] flex items-center gap-4">
         <div className="p-3 bg-white rounded-xl shadow-sm text-blue-600"><Zap size={24} /></div>
         <div className="flex-1">
            <p className="text-sm font-black text-slate-900 leading-tight">Instant UPI active</p>
            <p className="text-xs font-bold text-slate-400">Linked to traveler@okaxis</p>
         </div>
         <button className="text-rose-500"><Trash2 size={18} /></button>
      </div>
    </div>
  );
}

// --- TAB 4: NOTIFICATIONS WIRING ---
function NotificationTab() {
  return (
    <div className="space-y-8">
       <div>
          <h2 className="text-2xl font-black text-slate-900">Alerts</h2>
          <p className="text-slate-400 font-medium">How we reach you for trip updates.</p>
       </div>
       <div className="space-y-4">
          <ToggleItem label="WhatsApp Updates" desc="Get tickets and invoices on WhatsApp" defaultChecked />
          <ToggleItem label="Email Confirmation" desc="Formal receipt for every booking" defaultChecked />
          <ToggleItem label="Price Drop Alerts" desc="When your wishlist properties go on sale" />
       </div>
    </div>
  );
}

// --- UI COMPONENTS ---

function InputItem({ label, value, icon, onChange, type = "text" }) {
  return (
    <div className="space-y-2 group">
      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">{label}</label>
      <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 p-4 rounded-2xl focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-600/5 transition-all">
        <div className="text-slate-300 group-focus-within:text-blue-500">{icon}</div>
        <input 
          type={type}
          value={value} 
          onChange={(e) => onChange(e.target.value)}
          className="bg-transparent w-full outline-none font-bold text-slate-800 text-sm"
          placeholder={`Enter ${label}`}
        />
      </div>
    </div>
  );
}

function CreditCardItem({ brand, last4, expiry }) {
  return (
    <div className="bg-slate-900 p-6 rounded-[2rem] text-white relative overflow-hidden group shadow-xl">
       <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/20 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-blue-600/40 transition-colors" />
       <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-6">{brand}</p>
       <p className="text-xl font-black mb-6 tracking-[0.2em]">•••• •••• •••• {last4}</p>
       <div className="flex justify-between items-end">
          <div>
             <p className="text-[8px] font-black uppercase opacity-40">Expires</p>
             <p className="text-xs font-bold">{expiry}</p>
          </div>
          <CreditCard size={20} className="opacity-40" />
       </div>
    </div>
  );
}

function ToggleItem({ label, desc, defaultChecked = false }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
       <div className="max-w-[80%]">
          <p className="text-sm font-black text-slate-900">{label}</p>
          <p className="text-xs font-bold text-slate-400 leading-relaxed">{desc}</p>
       </div>
       <button 
        onClick={() => setChecked(!checked)}
        className={`w-12 h-6 rounded-full transition-all relative ${checked ? 'bg-blue-600' : 'bg-slate-300'}`}
       >
          <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${checked ? 'left-7' : 'left-1'}`} />
       </button>
    </div>
  );
}
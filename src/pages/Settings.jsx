import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, Lock, Bell, Shield, CreditCard, 
  ChevronRight, Camera, Mail, Phone, 
  MapPin, LogOut, CheckCircle2 
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Settings() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');

  const navItems = [
    { id: 'profile', icon: <User />, title: "Profile", desc: "Personal info & avatar" },
    { id: 'security', icon: <Lock />, title: "Security", desc: "Password & 2FA" },
    { id: 'payment', icon: <CreditCard />, title: "Payments", desc: "Cards & UPI" },
    { id: 'notifications', icon: <Bell />, title: "Alerts", desc: "Booking updates" },
    { id: 'privacy', icon: <Shield />, title: "Privacy", desc: "Data & visibility" },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 selection:bg-blue-100">
      <div className="max-w-6xl mx-auto px-6 py-12">
        
        {/* HEADER */}
        <div className="mb-12">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Account Settings</h1>
          <p className="text-slate-500 font-medium italic">Manage your premium Nilgiris Travel profile</p>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 items-start">
          
          {/* --- LEFT SIDE NAVIGATION (The Sidebar) --- */}
          <aside className="lg:col-span-4 space-y-2 sticky top-32">
            <div className="bg-white rounded-[2.5rem] p-4 shadow-sm border border-slate-100 overflow-hidden">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 group z-10`}
                >
                  <div className={`p-2.5 rounded-xl transition-colors ${
                    activeTab === item.id ? "bg-blue-600 text-white" : "bg-slate-50 text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600"
                  }`}>
                    {React.cloneElement(item.icon, { size: 20 })}
                  </div>
                  <div className="text-left">
                    <p className={`text-sm font-black tracking-tight ${activeTab === item.id ? "text-slate-900" : "text-slate-500"}`}>
                      {item.title}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-0.5">
                      {item.desc}
                    </p>
                  </div>

                  {activeTab === item.id && (
                    <motion.div 
                      layoutId="sidebarActivePill"
                      className="absolute inset-0 bg-slate-50 border border-slate-100 rounded-2xl -z-10"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  
                  {activeTab === item.id && (
                     <ChevronRight className="ml-auto text-blue-600" size={16} />
                  )}
                </button>
              ))}

              <div className="h-px bg-slate-50 my-4 mx-4" />
              
              <button 
                onClick={logout}
                className="w-full flex items-center gap-4 p-4 rounded-2xl text-rose-500 hover:bg-rose-50 transition-colors"
              >
                <div className="p-2.5 rounded-xl bg-rose-100/50"><LogOut size={20}/></div>
                <span className="text-sm font-black">Sign Out</span>
              </button>
            </div>
          </aside>

          {/* --- RIGHT SIDE CONTENT AREA --- */}
          <main className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="bg-white rounded-[3rem] p-10 shadow-xl shadow-blue-900/5 border border-white"
              >
                {activeTab === 'profile' && <ProfileContent user={user} />}
                {activeTab === 'security' && <PlaceholderContent title="Security" desc="Secure your account with two-factor authentication." />}
                {activeTab === 'payment' && <PlaceholderContent title="Payment Methods" desc="Manage your saved cards and payment preferences." />}
                {activeTab === 'notifications' && <PlaceholderContent title="Notifications" desc="Decide which trip updates you want to receive." />}
                {activeTab === 'privacy' && <PlaceholderContent title="Privacy" desc="Manage your data and connected third-party apps." />}
              </motion.div>
            </AnimatePresence>
          </main>

        </div>
      </div>
    </div>
  );
}

/* --- SUB-CONTENT COMPONENTS --- */

function ProfileContent({ user }) {
  return (
    <div className="space-y-10">
      <div className="flex items-center gap-8 pb-10 border-b border-slate-50">
        <div className="relative group">
          <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-3xl font-black text-white shadow-xl">
            {user?.name?.charAt(0) || "U"}
          </div>
          <button className="absolute -bottom-2 -right-2 bg-white p-2.5 rounded-2xl shadow-xl border border-slate-100 text-blue-600 hover:scale-110 transition-transform">
            <Camera size={18} />
          </button>
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-900">Personal Information</h2>
          <p className="text-slate-400 font-medium">Update your profile photo and personal details.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <InfoField label="Full Name" value={user?.name || "Premium Traveler"} icon={<User />} />
        <InfoField label="Email Address" value={user?.email || "hello@example.com"} icon={<Mail />} />
        <InfoField label="Phone Number" value="+91 98765 43210" icon={<Phone />} />
        <InfoField label="Location" value="Nilgiris, Tamil Nadu" icon={<MapPin />} />
      </div>

      <div className="pt-10 flex justify-end gap-4 border-t border-slate-50">
        <button className="px-8 py-4 rounded-2xl font-black text-sm text-slate-500 hover:bg-slate-50 transition-colors">Cancel</button>
        <button className="px-8 py-4 rounded-2xl font-black text-sm bg-slate-900 text-white shadow-xl hover:bg-blue-600 transition-all">Save Changes</button>
      </div>
    </div>
  );
}

function PlaceholderContent({ title, desc }) {
  return (
    <div className="py-20 flex flex-col items-center text-center">
      <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200 mb-6">
         <CheckCircle2 size={40} />
      </div>
      <h2 className="text-2xl font-black text-slate-900 mb-2">{title} Settings</h2>
      <p className="text-slate-500 max-w-sm mx-auto">{desc}</p>
      <button className="mt-8 text-blue-600 font-black uppercase text-xs tracking-widest hover:underline decoration-2 underline-offset-8">Configure Module</button>
    </div>
  );
}

function InfoField({ label, value, icon }) {
  return (
    <div className="space-y-2 group">
      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">{label}</label>
      <div className="flex items-center gap-4 bg-slate-50/50 border border-slate-100 p-4 rounded-2xl group-focus-within:border-blue-500 transition-all">
        <div className="text-slate-300 group-hover:text-blue-600 transition-colors">{React.cloneElement(icon, { size: 18 })}</div>
        <input 
          defaultValue={value} 
          className="bg-transparent w-full outline-none font-bold text-slate-800"
        />
      </div>
    </div>
  );
}
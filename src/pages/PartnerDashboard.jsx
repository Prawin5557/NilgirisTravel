import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Hotel, CalendarCheck, Settings, Plus,
  Star, Trash2, MapPin, Search, ArrowDownToLine, Mail,
  ShieldCheck, CreditCard, History, Eye, MessageSquare,
  TrendingUp, Zap, Building2, Wallet, X, AlertCircle, ChevronRight
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { createProperty, deleteProperty, getProperties } from "../services/propertyService";
import { formatCurrency } from "../utils/invoice";
import { validators } from "../utils/validators";

export default function PartnerDashboard() {
  const { user, logout } = useAuth();
  
  // --- STATE MANAGEMENT ---
  const [activeTab, setActiveTab] = useState("dashboard");
  const [properties, setProperties] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. DATA WIRING: Fetch only this partner's properties
  useEffect(() => {
    let isMounted = true;
    const loadPartnerInventory = async () => {
      try {
        setLoading(true);
        const allProperties = await getProperties();
        if (isMounted) {
          // Wiring: Filtering logic to show only items owned by current user
          const myStuff = allProperties.filter(p => p.ownerId === user?.id);
          setProperties(myStuff);
        }
      } catch (err) {
        toast.error("Cloud Sync Failed: Inventory unavailable.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (user?.id) loadPartnerInventory();
  }, [user?.id]);

  // 2. ANALYTICS WIRING
  const stats = useMemo(() => {
    const totalValue = properties.reduce((sum, p) => sum + (p.price || 0), 0);
    const avgRating = properties.length 
      ? (properties.reduce((sum, p) => sum + (p.rating || 0), 0) / properties.length).toFixed(1) 
      : "0.0";
    
    return {
      total: properties.length,
      revenue: totalValue,
      rating: avgRating,
      featured: properties.filter(p => p.isFeatured).length
    };
  }, [properties]);

  const chartData = useMemo(() => 
    properties.slice(0, 6).map((p, i) => ({ name: `Prop ${i+1}`, val: p.price }))
  , [properties]);

  // 3. ACTION HANDLERS (FULLY WIRED)
  const handleDelete = async (id) => {
    if (!window.confirm("Permanently delete this listing?")) return;
    
    toast.promise(deleteProperty(id), {
      loading: 'Removing from platform...',
      success: () => {
        setProperties(prev => prev.filter(p => p.id !== id));
        return "Listing deleted.";
      },
      error: 'Delete failed.'
    });
  };

  const handleAddListing = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    
    // Validation Wiring
    const payload = {
      name: fd.get("name"),
      type: fd.get("category"),
      location: fd.get("location"),
      priceFrom: Number(fd.get("price")),
      description: fd.get("description"),
      amenities: fd.get("amenities").split(",").map(a => a.trim())
    };

    if (!validators.name(payload.name).valid) return toast.error("Invalid Property Name");
    if (payload.priceFrom <= 0) return toast.error("Price must be greater than 0");

    setIsSubmitting(true);
    try {
      const newProp = await createProperty({ ...payload, ownerId: user.id });
      setProperties([newProp, ...properties]);
      setIsAddModalOpen(false);
      toast.success("Property is now Live!");
    } catch (err) {
      toast.error("Submission failed. Check your data.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Guard Clause
  if (user?.role !== "partner" && user?.role !== "admin") {
    return <AccessDenied navigate={() => window.location.href = '/'} />;
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      
      {/* --- SIDEBAR --- */}
      <aside className="hidden lg:flex w-72 flex-col bg-[#0F172A] p-6 sticky top-0 h-screen">
        <div className="mb-12 flex items-center gap-3 px-2">
          <div className="bg-blue-600 text-white w-10 h-10 flex items-center justify-center rounded-xl shadow-lg shadow-blue-500/20">
             <Zap size={20} fill="white" />
          </div>
          <div>
            <h2 className="text-white font-black text-lg leading-none">Partner<span className="text-blue-500">Pro</span></h2>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Console v2.1</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarLink icon={<LayoutDashboard />} label="Market Overview" active={activeTab === "dashboard"} onClick={() => setActiveTab("dashboard")} />
          <SidebarLink icon={<Hotel />} label="My Properties" active={activeTab === "inventory"} onClick={() => setActiveTab("inventory")} count={properties.length} />
          <SidebarLink icon={<CalendarCheck />} label="Live Bookings" active={activeTab === "bookings"} onClick={() => setActiveTab("bookings")} />
          <SidebarLink icon={<MessageSquare />} label="Guest Reviews" active={activeTab === "reviews"} onClick={() => setActiveTab("reviews")} />
          <SidebarLink icon={<Wallet />} label="Payouts" active={activeTab === "payouts"} onClick={() => setActiveTab("payouts")} />
          <div className="h-px bg-white/5 my-6 mx-2" />
          <SidebarLink icon={<Settings />} label="Business Settings" active={activeTab === "settings"} onClick={() => setActiveTab("settings")} />
        </nav>

        <button onClick={logout} className="mt-auto flex items-center gap-3 p-4 rounded-2xl bg-white/5 text-slate-400 hover:text-rose-500 transition-all">
          <Trash2 size={18} />
          <span className="text-xs font-black uppercase tracking-widest">Terminate Session</span>
        </button>
      </aside>

      {/* --- MAIN WORKSPACE --- */}
      <main className="flex-1 p-8 md:p-12 overflow-y-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight capitalize">{activeTab.replace("-", " ")}</h1>
            <p className="text-slate-500 font-medium">Verified Partner Workspace for {user?.name}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative group hidden md:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
              <input 
                type="text" placeholder="Search my inventory..." 
                className="bg-white border-none rounded-2xl py-3.5 pl-12 pr-6 text-sm font-bold shadow-sm focus:ring-4 focus:ring-blue-500/5 w-64"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-500/20 transition-all active:scale-95 flex items-center gap-2"
            >
              <Plus size={18} /> New Listing
            </button>
          </div>
        </header>

        {loading ? <DashboardLoader /> : (
          <AnimatePresence mode="wait">
            
            {/* OVERVIEW TAB */}
            {activeTab === "dashboard" && (
              <motion.div key="dash" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                  <StatCard label="Active Stays" val={stats.total} change="+2 this month" icon={<Building2 />} color="blue" />
                  <StatCard label="Asset Value" val={formatCurrency(stats.revenue)} change="Total Base" icon={<Wallet />} color="emerald" />
                  <StatCard label="Avg Rating" val={`${stats.rating}/5`} change="Guest Satisfaction" icon={<Star />} color="orange" />
                  <StatCard label="Featured" val={stats.featured} change="High Visibility" icon={<Eye />} color="purple" />
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
                    <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-2"><TrendingUp className="text-blue-600" size={20}/> Yield Performance</h3>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                              <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} />
                          <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                          <Area type="monotone" dataKey="val" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorVal)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl">
                     <div className="relative z-10">
                        <h3 className="text-xl font-black mb-6">Partner Actions</h3>
                        <div className="space-y-3">
                           <ActionItem label="Export Monthly Report" icon={<ArrowDownToLine/>} />
                           <ActionItem label="Bulk Price Update" icon={<Zap/>} />
                           <ActionItem label="Account Verification" icon={<ShieldCheck/>} active />
                        </div>
                     </div>
                     <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-blue-600/20 rounded-full blur-3xl" />
                  </div>
                </div>
              </motion.div>
            )}

            {/* INVENTORY TAB */}
            {activeTab === "inventory" && (
              <motion.div key="inv" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                {properties.map(item => (
                  <div key={item.id} className="group bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden hover:shadow-2xl hover:border-blue-200 transition-all duration-500">
                    <div className="relative h-56 overflow-hidden">
                      <img src={item.imageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945"} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-xl text-[10px] font-black uppercase text-blue-600">{item.type}</div>
                      <button onClick={() => handleDelete(item.id)} className="absolute top-4 right-4 bg-white/90 text-rose-500 p-2.5 rounded-full hover:bg-rose-500 hover:text-white transition-all shadow-lg"><Trash2 size={16}/></button>
                    </div>
                    <div className="p-8">
                       <h4 className="text-xl font-black text-slate-900 mb-1">{item.name}</h4>
                       <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-6 flex items-center gap-1.5"><MapPin size={14} className="text-blue-600"/> {item.location}</p>
                       <div className="flex justify-between items-center border-t border-slate-100 pt-6">
                          <div>
                             <p className="text-[10px] font-black text-slate-400 uppercase">Base Rate</p>
                             <p className="text-lg font-black text-slate-900">{formatCurrency(item.price)}</p>
                          </div>
                          <div className="flex items-center gap-1 bg-blue-50 text-blue-600 px-3 py-1.5 rounded-xl text-xs font-black">
                             <Star size={14} className="fill-blue-600" /> {item.rating || "New"}
                          </div>
                       </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* PLACEHOLDER TABS */}
            {(activeTab === "bookings" || activeTab === "reviews" || activeTab === "payouts") && (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-[3rem] p-20 text-center border-2 border-dashed border-slate-200 shadow-inner">
                 <AlertCircle size={64} className="mx-auto text-slate-200 mb-6" />
                 <h3 className="text-2xl font-black text-slate-900 capitalize">Module Integration Pending</h3>
                 <p className="text-slate-400 max-w-sm mx-auto mt-2">The {activeTab} API endpoint is scheduled for the next release.</p>
              </motion.div>
            )}

          </AnimatePresence>
        )}
      </main>

      {/* --- ADD MODAL WIRING --- */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-6">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-2xl">
               <div className="p-10 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                  <div>
                    <h3 className="text-3xl font-black text-slate-900">New Listing</h3>
                    <p className="text-slate-500 font-medium">Add your property to the Nilgiris catalog.</p>
                  </div>
                  <button onClick={() => setIsAddModalOpen(false)} className="p-3 bg-white rounded-2xl text-slate-400 hover:text-slate-900 transition-colors shadow-sm"><X/></button>
               </div>
               <form onSubmit={handleAddListing} className="p-10 space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <InputField label="Service Name" name="name" placeholder="e.g. Misty Peaks Villa" />
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Property Type</label>
                       <select name="category" className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold text-slate-900">
                          <option>Hotel</option><option>Villa</option><option>Homestay</option><option>Resort</option>
                       </select>
                    </div>
                    <InputField label="Base Price (Per Night)" name="price" type="number" placeholder="₹ 4500" />
                    <InputField label="Full Address" name="location" placeholder="Coonoor, Nilgiris" />
                    <div className="md:col-span-2">
                       <InputField label="Description" name="description" placeholder="Describe the mountain view..." />
                    </div>
                    <div className="md:col-span-2">
                       <InputField label="Amenities (Comma separated)" name="amenities" placeholder="WiFi, Pool, Breakfast" />
                    </div>
                  </div>
                  <button disabled={isSubmitting} className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/30">
                    {isSubmitting ? "Syncing with Platform..." : "Publish Live Listing"}
                  </button>
               </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- MASTER SUB-COMPONENTS ---

function SidebarLink({ icon, label, active, onClick, count }) {
  return (
    <button onClick={onClick} className={`relative flex w-full items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300 group z-10 ${active ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}>
       <span className={`${active ? 'text-blue-500' : 'text-slate-600 group-hover:text-blue-400'}`}>{icon}</span>
       <span className="flex-1 text-left text-sm font-black tracking-tight">{label}</span>
       {count > 0 && <span className="bg-blue-600 text-white text-[9px] px-1.5 py-0.5 rounded-md font-black">{count}</span>}
       {active && <motion.div layoutId="partnerNav" className="absolute inset-0 bg-white/5 border border-white/10 -z-10 rounded-xl" />}
    </button>
  );
}

function StatCard({ label, val, change, icon, color }) {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
  };
  return (
    <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
       <div className="flex justify-between items-start mb-6">
          <div className={`p-3 rounded-2xl ${tones[color]}`}>{icon}</div>
          <span className="text-[10px] font-black uppercase bg-slate-50 text-slate-400 px-2 py-1 rounded-lg">{change}</span>
       </div>
       <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">{label}</p>
       <h4 className="text-3xl font-black text-slate-900 tracking-tighter">{val}</h4>
    </div>
  );
}

function InputField({ label, name, placeholder, type="text" }) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-black uppercase text-slate-400 ml-1">{label}</label>
      <input 
        name={name} type={type} placeholder={placeholder} required
        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold text-slate-900 outline-none focus:border-blue-600 transition-all placeholder:text-slate-300"
      />
    </div>
  );
}

function ActionItem({ label, icon, active }) {
  return (
    <button className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${active ? 'bg-blue-600 border-blue-500 text-white' : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'}`}>
       <span className="text-xs font-black uppercase tracking-widest">{label}</span>
       {icon}
    </button>
  );
}

function DashboardLoader() {
  return (
    <div className="space-y-12">
       <div className="grid grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-32 bg-slate-200 animate-pulse rounded-[2rem]" />)}
       </div>
       <div className="h-96 bg-slate-200 animate-pulse rounded-[3rem]" />
    </div>
  );
}

function AccessDenied({ navigate }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-[3.5rem] p-12 text-center shadow-2xl">
         <ShieldCheck size={64} className="mx-auto text-rose-500 mb-8" />
         <h1 className="text-3xl font-black text-slate-900 mb-4">Partner Only Zone</h1>
         <p className="text-slate-500 font-medium mb-10">You need a verified Partner Account to access listing management.</p>
         <button onClick={navigate} className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black flex items-center justify-center gap-3">
            <ArrowRight size={20} /> Back to Travel
         </button>
      </div>
    </div>
  );
}
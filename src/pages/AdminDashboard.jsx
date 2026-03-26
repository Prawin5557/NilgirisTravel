import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity, Ban, Bell, Building2, Download, LayoutDashboard,
  Layers, RefreshCw, Search, Settings, ShieldAlert, ShieldCheck,
  Users, Wallet, Trash2, Eye, ArrowUpRight, Server, Database, 
  Percent, X, Zap, MapPin, LogOut, Home // Home icon added
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer
} from "recharts";
import { toast } from "sonner";

// Services & Utils
import { useAuth } from "../context/AuthContext";
import { 
  getAdminBookings, getAdminProperties, getAdminStats, 
  getAdminUsers, updateAdminUserStatus 
} from "../services/adminService";
import { formatCurrency } from "../utils/invoice";

const chartData = [
  { name: "Mon", rev: 45000 },
  { name: "Tue", rev: 52000 },
  { name: "Wed", rev: 38000 },
  { name: "Thu", rev: 65000 },
  { name: "Fri", rev: 89000 },
  { name: "Sat", rev: 95000 },
  { name: "Sun", rev: 72000 },
];

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  // States
  const [activeTab, setActiveTab] = useState("overview");
  const [invFilter, setInvFilter] = useState("hotel"); // Sub-tab state for inventory
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. DATA INITIALIZATION
  const loadAdminUniverse = async () => {
    setLoading(true);
    try {
      const [s, u, p, b] = await Promise.all([
        getAdminStats(), getAdminUsers(), getAdminProperties(), getAdminBookings()
      ]);
      setStats(s);
      setUsers(u || []);
      setProperties(p || []);
      setBookings(b || []);
    } catch (err) {
      console.error(err);
      toast.error("Universe Sync Failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAdminUniverse(); }, []);

  const handleToggleUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === "Active" ? "Banned" : "Active";
    try {
      await updateAdminUserStatus(userId, newStatus);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: newStatus } : u));
      toast.success(`User is now ${newStatus}`);
    } catch (err) {
      toast.error("Security update failed");
    }
  };

  // 2. GLOBAL SEARCH & CATEGORY FILTER ENGINE
  const query = searchQuery.toLowerCase().trim();

  const filteredUsers = useMemo(() => 
    users.filter(u => u.name?.toLowerCase().includes(query) || u.email?.toLowerCase().includes(query)), 
  [users, query]);

  const filteredBookings = useMemo(() => 
    bookings.filter(b => (b.title || b.propertyTitle || "Travel").toLowerCase().includes(query) || (b.bookingCode || "").toLowerCase().includes(query)), 
  [bookings, query]);

  // FIX: Filters properties based on BOTH search query AND sub-tab (hotel/transit/package)
  const filteredProperties = useMemo(() => {
    return properties.filter(p => {
      const matchesTab = p.type === invFilter;
      const matchesSearch = (p.title || p.name || "").toLowerCase().includes(query) || (p.location || "").toLowerCase().includes(query);
      return matchesTab && matchesSearch;
    });
  }, [properties, query, invFilter]);

  if (user?.role !== "admin") return <AccessDeniedScreen />;

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] overflow-hidden font-sans">
      
      {/* SIDEBAR */}
      <aside className="hidden lg:flex w-80 flex-col bg-slate-950 p-6 sticky top-0 h-screen border-r border-white/5">
        <div className="mb-12 flex items-center gap-4 px-2">
          <div className="bg-blue-600 text-white w-12 h-12 flex items-center justify-center rounded-2xl font-black text-2xl shadow-xl shadow-blue-500/20">NT</div>
          <div>
            <p className="text-white font-black leading-none tracking-tighter text-xl">Admin<span className="text-blue-500">Core</span></p>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Enterprise Level</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarLink icon={<LayoutDashboard size={20}/>} label="Executive Overview" active={activeTab === "overview"} onClick={() => setActiveTab("overview")} />
          <SidebarLink icon={<ShieldCheck size={20}/>} label="Account Directory" active={activeTab === "users"} onClick={() => setActiveTab("users")} count={users.filter(u => u.status === 'Pending').length} />
          <SidebarLink icon={<Layers size={20}/>} label="Service Inventory" active={activeTab === "properties"} onClick={() => setActiveTab("properties")} />
          <SidebarLink icon={<Wallet size={20}/>} label="Financial Ledger" active={activeTab === "bookings"} onClick={() => setActiveTab("bookings")} />
          <div className="h-px bg-white/5 my-6 mx-2" />
          <SidebarLink icon={<Server size={20}/>} label="System Config" active={activeTab === "settings"} onClick={() => setActiveTab("settings")} />
        </nav>

        {/* HOME BUTTON CARD (Fixed style & Logic) */}
        <div className="mt-auto bg-blue-600 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
           <Zap className="absolute -right-4 -bottom-4 w-24 h-24 text-white/10 group-hover:rotate-12 transition-transform duration-500" />
           <p className="text-[10px] font-black uppercase mb-1 opacity-80 tracking-widest">Master Console</p>
           <h4 className="text-xl font-black mb-6">Return to Home</h4>
           <button 
             onClick={() => navigate('/')} 
             className="w-full flex items-center justify-center gap-2 text-[10px] font-black uppercase bg-white text-blue-600 py-4 rounded-2xl shadow-xl hover:bg-slate-100 transition-all active:scale-95 relative z-10"
           >
             <Home size={14}/> Go to Homepage
           </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 h-screen overflow-y-auto no-scrollbar relative">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-slate-200 px-10 py-6 flex items-center justify-between">
          <div className="relative w-[450px]">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
            <input 
              type="text" placeholder="Search Master Universe..."
              className="w-full bg-slate-100/50 border-none rounded-2xl py-4 pl-14 pr-4 text-sm font-bold focus:ring-4 focus:ring-blue-500/10 transition-all"
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-6">
             <div className="text-right">
                <p className="text-sm font-black text-slate-900">{user?.name}</p>
                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Master Admin</p>
             </div>
             <button onClick={logout} className="p-3 bg-slate-100 text-slate-400 hover:text-rose-500 rounded-2xl transition-all shadow-sm" title="Logout Session">
               <LogOut size={20}/>
             </button>
          </div>
        </header>

        <div className="p-10 max-w-[1600px] mx-auto">
          <AnimatePresence mode="wait">
            
            {/* TAB 1: OVERVIEW */}
            {activeTab === "overview" && (
              <motion.div key="ov" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div className="flex justify-between items-end mb-10">
                   <div>
                      <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Market Dashboard</h1>
                      <p className="text-slate-500 mt-2 text-lg">Real-time stats across the Nilgiris ecosystem.</p>
                   </div>
                   <button onClick={loadAdminUniverse} className="bg-white border border-slate-200 px-6 py-3 rounded-2xl font-black text-xs uppercase flex items-center gap-2 hover:bg-slate-50 transition-all shadow-sm">
                      <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Sync Data
                   </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                  <StatBox label="Gross Revenue" val={formatCurrency(stats?.totalRevenue || 0)} change="+14.2%" icon={<Wallet/>} color="blue" />
                  <StatBox label="Platform Users" val={stats?.totalUsers || 0} change="Verified" icon={<Users/>} color="orange" />
                  <StatBox label="Active Listings" val={stats?.totalProperties || 0} change="Live" icon={<Building2/>} color="emerald" />
                  <StatBox label="Reservations" val={stats?.totalBookings || 0} change="Synced" icon={<Activity/>} color="purple" />
                </div>

                <div className="grid lg:grid-cols-3 gap-8 mb-10">
                  <div className="lg:col-span-2 bg-white rounded-[3rem] border border-slate-200 p-10 shadow-sm min-h-[450px]">
                    <h3 className="text-2xl font-black text-slate-900 mb-10 tracking-tight">Revenue Velocity</h3>
                    <div className="h-[350px] w-full" key={activeTab}> {/* FIX: key prevents width -1 error */}
                       <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={50}>
                          <AreaChart data={chartData}>
                             <defs>
                                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                   <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                                   <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                                </linearGradient>
                             </defs>
                             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                             <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 700, fill: '#94a3b8'}} />
                             <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 700, fill: '#94a3b8'}} />
                             <Tooltip contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)'}} />
                             <Area type="monotone" dataKey="rev" stroke="#2563eb" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                          </AreaChart>
                       </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-slate-950 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
                     <h3 className="text-2xl font-black mb-8 relative z-10 text-white">System Tasks</h3>
                     <div className="space-y-4 relative z-10">
                        <QuickAction icon={<Download/>} label="Export Financial Report" />
                        <QuickAction icon={<Bell/>} label="Broadcast System Alert" />
                        <QuickAction icon={<Database/>} label="Flush System Cache" />
                     </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 2: SERVICE INVENTORY (WITH FULL FILTERING) */}
            {activeTab === "properties" && (
              <motion.div key="pr" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="mb-10 flex justify-between items-end">
                   <div>
                      <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Inventory</h1>
                      <p className="text-slate-500 text-lg mt-2">Auditing platform assets.</p>
                   </div>
                   {/* SUB-TAB SELECTORS */}
                   <div className="flex gap-3 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
                      <TabFilter label="Hotels" active={invFilter === "hotel"} onClick={() => setInvFilter("hotel")} />
                      <TabFilter label="Transit" active={invFilter === "transit"} onClick={() => setInvFilter("transit")} />
                      <TabFilter label="Packages" active={invFilter === "package"} onClick={() => setInvFilter("package")} />
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                   {filteredProperties.length > 0 ? filteredProperties.map(p => (
                     <div key={p.id} className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden group hover:shadow-2xl transition-all duration-500 shadow-sm">
                        <div className="relative h-56 overflow-hidden">
                           <img src={p.image || p.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                           <div className={`absolute top-5 right-5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase text-white shadow-lg ${p.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`}>{p.status}</div>
                        </div>
                        <div className="p-8">
                           <h4 className="text-xl font-black text-slate-900 mb-2 leading-tight">{p.title || p.name}</h4>
                           <p className="text-xs font-black text-slate-400 uppercase flex items-center gap-2"><MapPin size={14} className="text-blue-500" /> {p.location || "Ooty, Nilgiris"}</p>
                           <div className="flex items-center justify-between pt-6 border-t border-slate-50 mt-6">
                              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset ID: #{p.id}</div>
                              <button className="bg-slate-900 text-white p-3 rounded-xl hover:bg-blue-600 transition-colors shadow-lg"><Eye size={16}/></button>
                           </div>
                        </div>
                     </div>
                   )) : (
                     <div className="col-span-full py-32 text-center bg-white rounded-[3rem] border border-dashed border-slate-300">
                        <Building2 size={48} className="mx-auto text-slate-200 mb-4" />
                        <p className="text-slate-400 font-bold uppercase tracking-widest">No {invFilter}s found in system.</p>
                     </div>
                   )}
                </div>
              </motion.div>
            )}

            {/* TAB 3: FINANCIAL LEDGER (FULL WIRING) */}
            {activeTab === "bookings" && (
              <motion.div key="bk" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="mb-10">
                   <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Financial Ledger</h1>
                   <p className="text-slate-500 text-lg mt-2">Audit-level tracking for all reservation transactions.</p>
                </div>

                <div className="bg-white rounded-[3rem] border border-slate-200 overflow-hidden shadow-sm">
                   <table className="w-full text-left">
                      <thead className="bg-slate-50 border-b border-slate-200">
                         <tr>
                            <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Details</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Revenue</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Security Status</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Actions</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                         {filteredBookings.length > 0 ? filteredBookings.map(b => (
                           <tr key={b.id} className="hover:bg-blue-50/30 transition-colors group">
                              <td className="px-8 py-6">
                                 <p className="font-black text-slate-900 leading-tight">{b.title || b.propertyTitle || "Travel Booking"}</p>
                                 <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Code: {b.bookingCode || b.id}</p>
                              </td>
                              <td className="px-8 py-6">
                                 <p className="text-sm font-black text-slate-900">{formatCurrency(b.finalAmount || b.totalAmount || 0)}</p>
                              </td>
                              <td className="px-8 py-6">
                                 <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest ${b.status === 'Confirmed' || b.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                    {b.status}
                                 </span>
                              </td>
                              <td className="px-8 py-6 text-right">
                                 <button className="p-3 bg-slate-50 text-slate-400 hover:text-blue-600 rounded-xl transition-all shadow-sm"><Eye size={16}/></button>
                              </td>
                           </tr>
                         )) : (
                            <tr>
                               <td colSpan="4" className="px-8 py-24 text-center">
                                  <Wallet size={32} className="mx-auto text-slate-200 mb-2" />
                                  <p className="text-slate-400 font-bold">Ledger is currently empty.</p>
                               </td>
                            </tr>
                         )}
                      </tbody>
                   </table>
                </div>
              </motion.div>
            )}

            {/* TAB 4: ACCOUNT DIRECTORY */}
            {activeTab === "users" && (
              <motion.div key="us" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="mb-10"><h1 className="text-5xl font-black text-slate-900 tracking-tighter">Directory</h1></div>
                <div className="bg-white rounded-[3rem] border border-slate-200 overflow-hidden shadow-sm">
                   <table className="w-full text-left">
                      <thead className="bg-slate-50 border-b border-slate-200">
                         <tr>
                            <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">User Profile</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Role</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Status</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Actions</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                         {filteredUsers.map(u => (
                           <tr key={u.id} className="hover:bg-blue-50/30 transition-colors group">
                              <td className="px-8 py-6"><div className="flex items-center gap-4"><div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all">{u.name?.charAt(0)}</div><div><p className="font-black text-slate-900">{u.name}</p><p className="text-xs font-bold text-slate-400">{u.email}</p></div></div></td>
                              <td className="px-8 py-6"><span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest ${u.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>{u.role}</span></td>
                              <td className="px-8 py-6"><div className="flex items-center gap-2"><div className={`w-2 h-2 rounded-full ${u.status === 'Active' ? 'bg-emerald-500' : 'bg-rose-500'}`} /><span className="text-sm font-bold text-slate-700">{u.status}</span></div></td>
                              <td className="px-8 py-6 text-right"><div className="flex justify-end gap-2"><button onClick={() => setSelectedUser(u)} className="p-3 bg-slate-50 text-slate-400 hover:text-blue-600 rounded-xl transition-all shadow-sm"><Eye size={16}/></button><button onClick={() => handleToggleUserStatus(u.id, u.status)} className={`p-3 rounded-xl transition-all shadow-sm ${u.status === 'Active' ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}><Ban size={16}/></button></div></td>
                           </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
              </motion.div>
            )}

            {/* TAB 5: SYSTEM CONFIG */}
            {activeTab === "settings" && (
              <motion.div key="st" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto py-20">
                   <ConfigCard title="Finance" icon={<Percent className="text-blue-600" />}><ConfigInput label="Platform Fee (%)" val="18" /><ConfigInput label="Payout Threshold" val="₹5,000" /></ConfigCard>
                   <ConfigCard title="Infrastructure" icon={<Database className="text-purple-600" />}><ConfigInput label="Node Status" val="Primary Alpha" readonly /><ConfigToggle label="Maintenance Mode" active={false} /></ConfigCard>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>

      {/* USER DETAIL MODAL (Maintained Design) */}
      <AnimatePresence>
         {selectedUser && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-6">
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white w-full max-w-2xl rounded-[3.5rem] overflow-hidden shadow-2xl">
                 <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="text-3xl font-black text-slate-900">Account Intel</h3>
                    <button onClick={() => setSelectedUser(null)} className="p-3 bg-white rounded-2xl shadow-sm hover:bg-slate-100 transition-all"><X size={20}/></button>
                 </div>
                 <div className="p-12 space-y-10">
                    <div className="flex items-center gap-6">
                       <div className="w-24 h-24 rounded-[2.5rem] bg-blue-600 text-white flex items-center justify-center text-4xl font-black">{selectedUser.name?.charAt(0)}</div>
                       <div><h4 className="text-3xl font-black text-slate-900">{selectedUser.name}</h4><p className="text-slate-500 font-bold">{selectedUser.email}</p></div>
                    </div>
                    <div className="grid grid-cols-2 gap-6 pt-10 border-t border-slate-100"><Metric label="User ID" value={`#${selectedUser.id}`} /><Metric label="Security Level" value="Level 1 Verified" /></div>
                    <button onClick={() => toast.info("Activity log downloaded")} className="w-full py-5 bg-slate-900 text-white rounded-[1.5rem] font-black text-sm hover:bg-blue-600 transition-all shadow-xl">GENERATE ACTIVITY MANIFEST</button>
                 </div>
              </motion.div>
           </div>
         )}
      </AnimatePresence>
    </div>
  );
}

// UI SUB-COMPONENTS (Styling Exactly Preserved)
function SidebarLink({ icon, label, active, onClick, count }) {
  return (
    <button onClick={onClick} className={`relative flex w-full items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group z-10 ${active ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}>
       <span className={`${active ? 'text-blue-500' : 'text-slate-600 group-hover:text-blue-400'}`}>{icon}</span>
       <span className="flex-1 text-left text-sm font-black tracking-tight">{label}</span>
       {count > 0 && <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-lg font-black">{count}</span>}
       {active && <motion.div layoutId="adminNavPill" className="absolute inset-0 bg-white/5 border border-white/10 -z-10 rounded-2xl shadow-inner" />}
    </button>
  );
}

function StatBox({ label, val, change, icon, color }) {
  const tones = { blue: "bg-blue-600", orange: "bg-orange-500", emerald: "bg-emerald-500", purple: "bg-indigo-600" };
  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all group">
       <div className="flex justify-between items-start mb-6">
          <div className={`p-4 rounded-3xl text-white shadow-lg ${tones[color]}`}>{icon}</div>
          <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-2 py-1 rounded-lg">{change}</span>
       </div>
       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
       <h4 className="text-4xl font-black text-slate-900 tracking-tighter">{val}</h4>
    </div>
  );
}

function TabFilter({ label, active, onClick }) {
  return (
     <button 
       onClick={onClick}
       className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${active ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-slate-400 hover:text-blue-600'}`}
     >
        {label}
     </button>
  );
}

function QuickAction({ icon, label }) {
  return (
    <button className="w-full flex items-center justify-between p-5 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-all group border border-white/5">
       <span className="text-xs font-black uppercase tracking-widest text-slate-400 group-hover:text-white">{label}</span>
       <span className="text-blue-400">{icon}</span>
    </button>
  );
}

function ConfigCard({ title, icon, children }) {
  return (<div className="bg-white rounded-[3rem] border border-slate-200 p-10 shadow-sm"><div className="flex items-center gap-4 mb-8"><div className="p-3 bg-slate-50 rounded-2xl">{icon}</div><h3 className="text-2xl font-black text-slate-900 tracking-tight">{title}</h3></div><div className="space-y-6">{children}</div></div>);
}

function ConfigInput({ label, val, readonly }) {
  return (<div className="space-y-2"><label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">{label}</label><input defaultValue={val} readOnly={readonly} className={`w-full p-4 rounded-2xl border border-slate-100 font-bold text-sm outline-none transition-all ${readonly ? 'bg-slate-50 text-slate-400' : 'bg-white text-slate-900 focus:border-blue-500'}`} /></div>);
}

function ConfigToggle({ label, active }) {
  return (<div className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl"><span className="text-xs font-black uppercase text-slate-900 tracking-wider">{label}</span><div className={`w-12 h-6 rounded-full relative transition-colors ${active ? 'bg-blue-600' : 'bg-slate-300'}`}><div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${active ? 'right-1' : 'left-1'}`} /></div></div>);
}

function Metric({ label, value }) {
  return (<div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p><p className="text-lg font-black text-slate-900">{value}</p></div>);
}

function AccessDeniedScreen() {
  return (
     <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-[3.5rem] p-12 text-center shadow-2xl border border-slate-100">
           <ShieldAlert size={64} className="mx-auto text-rose-500 mb-8" />
           <h1 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter">Security Violation</h1>
           <Link to="/" className="inline-flex w-full justify-center bg-slate-900 text-white py-5 rounded-[1.5rem] font-black uppercase text-xs shadow-xl hover:bg-blue-600 transition-all shadow-slate-900/10">Return to Homepage</Link>
        </div>
     </div>
  );
}
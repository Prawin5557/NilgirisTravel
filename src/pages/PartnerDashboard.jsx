import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Hotel,
  CalendarCheck,
  Settings,
  Plus,
  Star,
  Trash2,
  MapPin,
  Search,
  ArrowDownToLine,
  Mail,
  ShieldCheck,
  CreditCard,
  History,
  Eye,
  MessageSquare,
  TrendingUp,
  Zap,
  Building2,
  Wallet,
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { createProperty, deleteProperty, getProperties } from "../services/propertyService";

const SidebarLink = ({ icon, label, active, onClick, count }) => (
  <button onClick={onClick} className={`group relative flex w-full items-center gap-4 rounded-xl px-4 py-3 transition-all ${active ? "text-white" : "text-slate-400 hover:text-slate-200"}`}>
    {active && <motion.div layoutId="partnerNav" className="absolute inset-0 -z-10 rounded-xl border border-blue-500/20 bg-blue-600/10" />}
    <div className={`${active ? "text-blue-500" : "text-slate-500 group-hover:text-slate-300"}`}>{React.cloneElement(icon, { size: 18 })}</div>
    <span className="flex-1 text-left text-sm font-bold tracking-tight">{label}</span>
    {count > 0 && <span className="rounded-md bg-blue-600/20 px-2 py-0.5 text-[10px] font-black text-blue-400">{count}</span>}
  </button>
);

const StatCard = ({ label, val, change, icon, color }) => {
  const colors = { blue: "bg-blue-50 text-blue-600", emerald: "bg-emerald-50 text-emerald-600", orange: "bg-orange-50 text-orange-600", purple: "bg-purple-50 text-purple-600" };
  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
      <div className="mb-4 flex items-start justify-between">
        <div className={`rounded-xl p-3 ${colors[color]}`}>{React.cloneElement(icon, { size: 20 })}</div>
        <div className={`rounded-lg px-2 py-1 text-[10px] font-black ${change.startsWith("+") ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"}`}>{change}</div>
      </div>
      <p className="mb-1 text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
      <h4 className="text-2xl font-black tracking-tight text-slate-900">{val}</h4>
    </div>
  );
};

const QuickAction = ({ label, icon, onClick }) => (
  <button onClick={onClick} className="group flex w-full items-center justify-between rounded-xl bg-white/5 px-5 py-3.5 text-left text-xs font-bold transition-all hover:bg-white/10">
    {label}
    <div className="text-slate-500 transition-colors group-hover:text-white">{React.cloneElement(icon, { size: 16 })}</div>
  </button>
);

const EmptyPanel = ({ title, description }) => (
  <div className="rounded-[2rem] border border-slate-200 bg-white p-10 text-center shadow-sm">
    <h3 className="mb-2 text-xl font-black text-slate-900">{title}</h3>
    <p className="text-slate-500">{description}</p>
  </div>
);

export default function PartnerDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [properties, setProperties] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadProperties = async () => {
      try {
        const response = await getProperties();
        if (isMounted) {
          setProperties(response.filter((property) => property.ownerId === user?.id));
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.response?.data?.error || "Partner inventory could not be loaded.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (user?.id) {
      loadProperties();
    } else {
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  const filteredInventory = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return properties.filter((property) =>
      [property.name, property.type, property.location, property.status].some((value) =>
        String(value).toLowerCase().includes(query),
      ),
    );
  }, [properties, searchTerm]);

  const revenueData = useMemo(
    () => properties.slice(0, 7).map((property, index) => ({ name: `P${index + 1}`, revenue: property.priceFrom || 0 })),
    [properties],
  );

  const totalInventoryValue = properties.reduce((sum, property) => sum + Number(property.priceFrom || 0), 0);

  const handleDeleteItem = async (id) => {
    try {
      await deleteProperty(id);
      setProperties((current) => current.filter((property) => property.id !== id));
      toast.success("Listing deleted successfully");
    } catch (deleteError) {
      toast.error(deleteError.response?.data?.error || "Failed to delete listing.");
    }
  };

  const handleAddListing = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setIsSubmitting(true);

    try {
      const createdProperty = await createProperty({
        name: formData.get("name"),
        type: formData.get("category"),
        location: formData.get("location"),
        description: formData.get("description"),
        imageUrl: formData.get("imageUrl") || null,
        amenities: String(formData.get("amenities") || "").split(",").map((item) => item.trim()).filter(Boolean),
      });

      setProperties((current) => [createdProperty, ...current]);
      setIsAddModalOpen(false);
      toast.success("Property listed successfully");
      e.target.reset();
    } catch (submitError) {
      toast.error(submitError.response?.data?.error || "Failed to create property.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F1F5F9] font-sans">
      <aside className="sticky top-0 z-50 flex h-screen w-72 flex-col bg-[#0F172A] p-6 text-slate-300">
        <div className="mb-10 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/30"><Zap size={22} fill="white" /></div>
          <div>
            <h2 className="text-xl font-black leading-none tracking-tight text-white">Partner<span className="text-blue-500">Pro</span></h2>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">Live Inventory</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1">
          <SidebarLink icon={<LayoutDashboard />} label="Overview" active={activeTab === "dashboard"} onClick={() => setActiveTab("dashboard")} />
          <SidebarLink icon={<Hotel />} label="My Properties" active={activeTab === "inventory"} onClick={() => setActiveTab("inventory")} count={properties.length} />
          <SidebarLink icon={<CalendarCheck />} label="Bookings" active={activeTab === "bookings"} onClick={() => setActiveTab("bookings")} />
          <SidebarLink icon={<MessageSquare />} label="Reviews" active={activeTab === "reviews"} onClick={() => setActiveTab("reviews")} />
          <SidebarLink icon={<CreditCard />} label="Finance" active={activeTab === "payouts"} onClick={() => setActiveTab("payouts")} />
          <div className="my-6 mx-4 h-px bg-slate-800/50" />
          <SidebarLink icon={<Settings />} label="Settings" active={activeTab === "settings"} onClick={() => setActiveTab("settings")} />
        </nav>
        <div className="mt-auto rounded-2xl border border-white/5 bg-slate-800/40 p-4">
          <p className="mb-2 text-[10px] font-black uppercase text-slate-500">Logged in as</p>
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500 text-xs font-bold uppercase text-white">{user?.name?.charAt(0)}</div>
            <p className="truncate text-sm font-bold text-white">{user?.name}</p>
          </div>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-black capitalize tracking-tight text-slate-900">{activeTab}</h1>
            <p className="text-sm font-medium text-slate-500">Welcome back, {user?.name}. Your dashboard is now running on real inventory.</p>
          </div>
          <div className="flex gap-3">
            <div className="relative hidden md:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input type="text" placeholder="Search listings..." className="w-64 rounded-2xl border-none bg-white py-3 pl-12 pr-6 text-sm font-medium shadow-sm transition-all focus:ring-2 focus:ring-blue-500" onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            <button onClick={() => setIsAddModalOpen(true)} className="flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700 active:scale-95"><Plus size={18} /> New Listing</button>
          </div>
        </header>
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-40 animate-pulse rounded-[2rem] bg-white" />)}</div>
        ) : error ? (
          <EmptyPanel title="Unable to load partner data" description={error} />
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === "dashboard" && (
              <motion.div key="dash" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  <StatCard label="Live Listings" val={properties.length} change="Published" icon={<Building2 />} color="blue" />
                  <StatCard label="Starting Price Value" val={`₹${totalInventoryValue.toLocaleString("en-IN")}`} change="Combined base rates" icon={<Wallet />} color="emerald" />
                  <StatCard label="Average Rating" val={properties.length ? `${(properties.reduce((sum, property) => sum + Number(property.rating || 0), 0) / properties.length || 0).toFixed(1)}/5` : "0.0/5"} change="From reviews" icon={<Star />} color="orange" />
                  <StatCard label="Featured Listings" val={properties.filter((property) => property.isFeatured).length} change="Homepage eligible" icon={<Eye />} color="purple" />
                </div>
                <div className="grid items-stretch gap-8 lg:grid-cols-3">
                  <div className="min-w-0 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm lg:col-span-2">
                    <div className="mb-8 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 font-black text-slate-800"><TrendingUp size={20} className="text-blue-500" /> Listing Price Trends</h3>
                      <span className="rounded-full bg-slate-50 px-3 py-2 text-xs font-bold">Live property data</span>
                    </div>
                    <div className="h-[300px] w-full min-w-0">
                      <ResponsiveContainer width="99%" height="100%" minWidth={280}>
                        <AreaChart data={revenueData}>
                          <defs><linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} /><stop offset="95%" stopColor="#3b82f6" stopOpacity={0} /></linearGradient></defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600, fill: "#94a3b8" }} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600, fill: "#94a3b8" }} />
                          <Tooltip contentStyle={{ borderRadius: "16px", border: "none", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }} />
                          <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="relative overflow-hidden rounded-[2rem] bg-slate-900 p-8 text-white shadow-2xl">
                    <div className="relative z-10">
                      <h3 className="mb-6 text-xl font-black">Partner Shortcuts</h3>
                      <div className="space-y-3">
                        <QuickAction label="Download Inventory Snapshot" icon={<ArrowDownToLine />} onClick={() => toast.success("Inventory export coming next")} />
                        <QuickAction label="Contact Support Team" icon={<Mail />} onClick={() => toast.success("Support request drafted")} />
                        <QuickAction label="Review Trust Status" icon={<ShieldCheck />} onClick={() => toast.success("Account is verified")} />
                        <div className="mt-8 rounded-3xl bg-blue-600 p-6">
                          <p className="mb-1 text-xs font-bold uppercase tracking-widest opacity-80">Partner Status</p>
                          <h4 className="text-2xl font-black">Verified Partner</h4>
                          <p className="mt-3 text-[10px] font-bold uppercase opacity-80">Inventory and access are synced with backend services.</p>
                        </div>
                      </div>
                    </div>
                    <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />
                  </div>
                </div>
              </motion.div>
            )}
            {activeTab === "inventory" && (
              <motion.div key="inventory" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filteredInventory.length ? filteredInventory.map((item) => (
                  <div key={item.id} className="group overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition-all hover:shadow-xl">
                    <div className="relative h-56 overflow-hidden">
                      <img src={item.imageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=800"} alt={item.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      <div className="absolute left-4 top-4 flex gap-2">
                        <span className="rounded-full bg-white/90 px-3 py-1 text-[10px] font-black uppercase text-blue-600 backdrop-blur">{item.type}</span>
                        <span className="rounded-full bg-emerald-500 px-3 py-1 text-[10px] font-black uppercase text-white">{item.status}</span>
                      </div>
                      <button onClick={() => handleDeleteItem(item.id)} className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-slate-600 shadow-sm transition-colors hover:text-rose-600"><Trash2 size={16} /></button>
                    </div>
                    <div className="p-6">
                      <div className="mb-2 flex items-start justify-between"><h4 className="text-lg font-black leading-tight text-slate-900">{item.name}</h4><div className="flex items-center gap-1 text-sm font-bold text-orange-500"><Star size={14} fill="currentColor" /> {item.rating || "New"}</div></div>
                      <p className="mb-6 flex items-center gap-1 text-sm font-medium text-slate-500"><MapPin size={14} /> {item.location}</p>
                      <div className="flex items-center gap-2">{(item.amenities || []).slice(0, 3).map((amenity) => <span key={amenity} className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">{amenity}</span>)}</div>
                    </div>
                  </div>
                )) : <div className="md:col-span-2 xl:col-span-3"><EmptyPanel title="No listings yet" description="Create your first property to start publishing live inventory." /></div>}
              </motion.div>
            )}
            {activeTab === "bookings" && <motion.div key="bookings" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><EmptyPanel title="Partner bookings endpoint not available yet" description="Mock booking data has been removed. Connect a partner bookings API to populate this section." /></motion.div>}
            {activeTab === "reviews" && <motion.div key="reviews" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><EmptyPanel title="No review feed connected yet" description="This section is ready for live review data when the backend exposes a partner review endpoint." /></motion.div>}
            {activeTab === "payouts" && (
              <motion.div key="payouts" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="grid gap-6 md:grid-cols-3">
                  <div className="flex flex-col justify-between rounded-[2.5rem] bg-gradient-to-br from-blue-600 to-indigo-700 p-10 text-white shadow-xl md:col-span-2">
                    <div><p className="mb-2 text-xs font-bold uppercase tracking-widest text-blue-100">Available after payout integration</p><h2 className="text-5xl font-black tracking-tighter">₹0.00</h2></div>
                    <div className="mt-8 flex gap-4"><button onClick={() => toast.info("Payout integration pending backend support")} className="rounded-2xl bg-white px-8 py-4 text-xs font-black uppercase tracking-widest text-blue-600 transition-all hover:shadow-lg">Withdraw to Bank</button><button className="rounded-2xl border border-white/20 bg-white/10 px-8 py-4 text-xs font-black uppercase tracking-widest text-white transition-all hover:bg-white/20">View Statement</button></div>
                  </div>
                  <div className="rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm">
                    <h4 className="mb-6 font-black text-slate-800">Settlement Account</h4>
                    <div className="mb-4 flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm"><CreditCard /></div><div><p className="text-sm font-bold text-slate-900">Bank account pending</p><p className="text-xs text-slate-400">Add payout details after backend support</p></div></div>
                    <button className="w-full py-3 text-xs font-black uppercase text-blue-600 hover:underline">Change Bank Account</button>
                  </div>
                </div>
                <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm"><h3 className="mb-6 flex items-center gap-2 text-lg font-black"><History size={20} className="text-blue-600" /> Payout History</h3><EmptyPanel title="No payout history yet" description="Mock payout records have been removed from the dashboard." /></div>
              </motion.div>
            )}
            {activeTab === "settings" && (
              <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl rounded-[2.5rem] border border-slate-200 bg-white p-10 shadow-sm">
                <div className="mb-10 flex flex-col items-center gap-8 border-b border-slate-100 pb-10 md:flex-row">
                  <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-slate-900 text-4xl font-black text-white shadow-2xl">{user?.name?.charAt(0)}</div>
                  <div className="text-center md:text-left">
                    <h2 className="mb-1 text-3xl font-black text-slate-900">{user?.name}</h2>
                    <p className="mb-3 font-medium text-slate-500">Professional Host & Business Owner</p>
                    <div className="flex gap-2"><span className="flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-[10px] font-black uppercase text-blue-600"><ShieldCheck size={12} /> Verified ID</span><span className="flex items-center gap-1 rounded-full bg-slate-50 px-3 py-1 text-[10px] font-black uppercase text-slate-600">Business Account</span></div>
                  </div>
                </div>
                <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
                  <SettingsField label="Legal Entity Name" val={user?.name} />
                  <SettingsField label="Official Email Address" val={user?.email} />
                  <SettingsField label="API Base URL" val={import.meta.env.VITE_API_BASE_URL?.trim() || "/api"} />
                  <SettingsField label="Partner ID" val={String(user?.id || "")} />
                </div>
                <div className="mt-12 flex items-center justify-between border-t border-slate-100 pt-8"><button className="text-sm font-bold text-rose-600 hover:underline">Deactivate Business Account</button><button onClick={() => toast.success("Profile changes saved locally")} className="rounded-2xl bg-slate-900 px-8 py-4 text-xs font-black uppercase tracking-widest text-white shadow-xl transition-all hover:bg-blue-600">Save Profile Changes</button></div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>
      <AnimatePresence>
        {isAddModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-2xl overflow-hidden rounded-[3rem] bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 p-8">
                <div><h3 className="text-2xl font-black text-slate-900">Create New Listing</h3><p className="text-sm font-medium text-slate-500">Add your property to the live platform</p></div>
                <button onClick={() => setIsAddModalOpen(false)} className="rounded-full border border-slate-200 bg-white p-2 shadow-sm transition-all hover:bg-slate-100">×</button>
              </div>
              <form onSubmit={handleAddListing} className="p-8">
                <div className="mb-8 grid gap-6 md:grid-cols-2">
                  <div className="space-y-1"><label className="ml-1 text-[10px] font-black uppercase text-slate-400">Service Title</label><input name="name" required placeholder="e.g. Grand Heritage Hotel" className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 font-bold outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" /></div>
                  <div className="space-y-1"><label className="ml-1 text-[10px] font-black uppercase text-slate-400">Category</label><select name="category" className="w-full cursor-pointer appearance-none rounded-2xl border border-slate-200 bg-slate-50 p-4 font-bold outline-none focus:border-blue-500"><option>Hotel</option><option>Villa</option><option>Homestay</option></select></div>
                  <div className="space-y-1 md:col-span-2"><label className="ml-1 text-[10px] font-black uppercase text-slate-400">Location Address</label><input name="location" required placeholder="Enter city or full address" className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 font-bold outline-none focus:border-blue-500" /></div>
                  <div className="space-y-1 md:col-span-2"><label className="ml-1 text-[10px] font-black uppercase text-slate-400">Description</label><textarea name="description" required rows="4" placeholder="Describe the stay experience" className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 font-bold outline-none focus:border-blue-500" /></div>
                  <div className="space-y-1 md:col-span-2"><label className="ml-1 text-[10px] font-black uppercase text-slate-400">Image URL</label><input name="imageUrl" placeholder="https://..." className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 font-bold outline-none focus:border-blue-500" /></div>
                  <div className="space-y-1 md:col-span-2"><label className="ml-1 text-[10px] font-black uppercase text-slate-400">Amenities</label><input name="amenities" placeholder="WiFi, Parking, Breakfast" className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 font-bold outline-none focus:border-blue-500" /></div>
                </div>
                <button disabled={isSubmitting} className="w-full rounded-2xl bg-blue-600 py-5 font-black uppercase tracking-widest text-white shadow-xl shadow-blue-500/30 transition-all hover:bg-blue-700 active:scale-95 disabled:opacity-70">{isSubmitting ? "Publishing..." : "Publish Live Listing"}</button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SettingsField({ label, val }) {
  return (
    <div className="space-y-2">
      <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</label>
      <div className="flex items-center rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <input defaultValue={val} className="w-full bg-transparent text-sm font-bold text-slate-800 outline-none" />
      </div>
    </div>
  );
}

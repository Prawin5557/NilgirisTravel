import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Ban,
  Bell,
  Building2,
  Download,
  LayoutDashboard,
  Layers,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { getAdminBookings, getAdminProperties, getAdminStats, getAdminUsers, updateAdminUserStatus } from "../services/adminService";

const SidebarLink = ({ icon, label, active, onClick, count }) => (
  <button onClick={onClick} className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold transition-all ${active ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
    <span className="flex items-center gap-3">{icon}{label}</span>
    {count > 0 && <span className={`flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-[10px] font-black ${active ? "bg-white/20" : "bg-white/10"}`}>{count}</span>}
  </button>
);

const StatCard = ({ label, value, change, icon, color }) => {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    orange: "bg-orange-50 text-orange-600",
    emerald: "bg-emerald-50 text-emerald-600",
    purple: "bg-fuchsia-50 text-fuchsia-600",
  };

  return (
    <div className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-black tracking-tighter text-slate-900">{value}</p>
        </div>
        <div className={`rounded-2xl p-3 ${tones[color]}`}>{icon}</div>
      </div>
      <p className="text-xs font-bold text-slate-500">{change}</p>
    </div>
  );
};

const EmptyState = ({ title, description }) => (
  <div className="rounded-[2.5rem] border border-slate-100 bg-white p-10 text-center shadow-sm">
    <h3 className="mb-2 text-xl font-black text-slate-900">{title}</h3>
    <p className="text-slate-500">{description}</p>
  </div>
);

export default function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const [statsResponse, usersResponse, propertiesResponse, bookingsResponse] = await Promise.all([
          getAdminStats(),
          getAdminUsers(),
          getAdminProperties(),
          getAdminBookings(),
        ]);

        if (!isMounted) return;

        setStats(statsResponse);
        setUsers(usersResponse);
        setProperties(propertiesResponse);
        setBookings(bookingsResponse);
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.response?.data?.error || "Admin data could not be loaded.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  if (user?.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <ShieldAlert className="mx-auto mb-4 text-red-600" size={48} />
          <h1 className="mb-2 text-2xl font-black text-slate-900">Access Denied</h1>
          <p className="mb-6 font-medium text-slate-500">Only administrators can access this dashboard.</p>
          <a href="/" className="inline-block rounded-xl bg-blue-600 px-6 py-3 text-sm font-black text-white transition-all hover:bg-blue-700">Return to Home</a>
        </motion.div>
      </div>
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredUsers = useMemo(() => users.filter((entry) => [entry.name, entry.email, entry.role, entry.status].some((value) => String(value).toLowerCase().includes(normalizedQuery))), [normalizedQuery, users]);
  const filteredProperties = useMemo(() => properties.filter((property) => [property.name, property.type, property.location, property.status].some((value) => String(value).toLowerCase().includes(normalizedQuery))), [normalizedQuery, properties]);
  const filteredBookings = useMemo(() => bookings.filter((booking) => [booking.propertyName, booking.status, booking.paymentStatus, String(booking.id)].some((value) => String(value).toLowerCase().includes(normalizedQuery))), [bookings, normalizedQuery]);
  const pendingApprovals = users.filter((entry) => entry.status === "Pending" || entry.status === "Suspended").length;

  const handleExportCSV = () => {
    const data = [["ID", "Name", "Email", "Role", "Status"], ...filteredUsers.map((entry) => [entry.id, entry.name, entry.email, entry.role, entry.status])];
    const csv = data.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `admin-users-${new Date().toISOString()}.csv`;
    anchor.click();
    toast.success("CSV exported successfully");
  };

  const handleUserStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === "Active" ? "Suspended" : "Active";

    try {
      const updatedUser = await updateAdminUserStatus(id, nextStatus);
      setUsers((current) => current.map((entry) => (entry.id === id ? updatedUser : entry)));
      toast.success(`User marked as ${nextStatus}`);
    } catch (statusError) {
      toast.error(statusError.response?.data?.error || "Failed to update user status.");
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] font-sans selection:bg-blue-100">
      <aside className="sticky top-0 z-50 flex h-screen w-72 flex-col bg-slate-950 p-6">
        <div className="mb-12 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 font-black text-white shadow-lg">NT</div>
          <div>
            <p className="text-lg font-black leading-none tracking-tighter text-white">Admin<span className="text-blue-500">Panel</span></p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">Enterprise Console</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1">
          <SidebarLink icon={<LayoutDashboard />} label="Overview" active={activeTab === "overview"} onClick={() => setActiveTab("overview")} />
          <SidebarLink icon={<ShieldCheck />} label="Users" active={activeTab === "users"} onClick={() => setActiveTab("users")} count={pendingApprovals} />
          <SidebarLink icon={<Layers />} label="Properties" active={activeTab === "properties"} onClick={() => setActiveTab("properties")} />
          <SidebarLink icon={<Wallet />} label="Bookings" active={activeTab === "bookings"} onClick={() => setActiveTab("bookings")} />
          <div className="my-6 mx-4 h-px bg-slate-800/50" />
          <SidebarLink icon={<Settings />} label="Settings" active={activeTab === "settings"} onClick={() => setActiveTab("settings")} />
        </nav>
        <div className="mt-auto rounded-3xl border border-white/10 bg-white/5 p-4">
          <div className="mb-2 flex items-center gap-3"><div className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /><span className="text-[10px] font-black uppercase tracking-widest text-white">Live API Connected</span></div>
          <p className="text-[10px] font-bold leading-tight text-slate-500">Admin dashboard is running on backend data.</p>
        </div>
      </aside>
      <main className="relative h-screen flex-1 overflow-y-auto no-scrollbar">
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white/80 px-10 py-5 backdrop-blur-xl">
          <div className="relative w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" placeholder="Search users, properties or bookings..." className="w-full rounded-2xl border-none bg-slate-100/50 py-3 pl-12 text-sm font-bold transition-all focus:ring-2 focus:ring-blue-500/20" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} />
          </div>
          <div className="flex items-center gap-6">
            <button onClick={() => window.location.reload()} className="rounded-2xl bg-slate-100 p-3 text-slate-500 transition-all hover:bg-slate-900 hover:text-white"><RefreshCw size={18} /></button>
            <button onClick={handleExportCSV} className="rounded-2xl bg-slate-100 p-3 text-slate-500 transition-all hover:bg-slate-900 hover:text-white"><Download size={18} /></button>
            <div className="flex flex-col text-right">
              <p className="text-sm font-black">{user?.name || "Admin Staff"}</p>
              <p className="text-[10px] font-bold uppercase text-blue-600">Master Access</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 font-black text-white">{(user?.name || "A").charAt(0)}</div>
          </div>
        </header>
        <div className="p-10">
          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-40 animate-pulse rounded-[2rem] bg-white" />)}</div>
          ) : error ? (
            <EmptyState title="Unable to load admin data" description={error} />
          ) : (
            <AnimatePresence mode="wait">
              {activeTab === "overview" && (
                <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <div className="mb-8">
                    <h1 className="text-4xl font-black tracking-tighter text-slate-900">Platform Overview</h1>
                    <p className="mt-2 font-medium text-slate-500">Live system metrics and recent booking activity.</p>
                  </div>
                  <div className="mb-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    <StatCard label="Revenue" value={`₹${Number(stats?.totalRevenue || 0).toLocaleString("en-IN")}`} change="Paid bookings only" icon={<Wallet />} color="blue" />
                    <StatCard label="Total Users" value={stats?.totalUsers || 0} change="Platform accounts" icon={<Users />} color="orange" />
                    <StatCard label="Properties" value={stats?.totalProperties || 0} change="Published inventory" icon={<Building2 />} color="emerald" />
                    <StatCard label="Bookings" value={stats?.totalBookings || 0} change="All-time reservations" icon={<Activity />} color="purple" />
                  </div>
                  <div className="grid gap-8 lg:grid-cols-3">
                    <div className="rounded-[3rem] border border-slate-100 bg-white p-10 shadow-sm lg:col-span-2">
                      <div className="mb-8 flex items-center justify-between">
                        <h3 className="text-xl font-black text-slate-900">Recent Bookings</h3>
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-blue-600">{stats?.recentBookings?.length || 0} latest</span>
                      </div>
                      <div className="space-y-4">
                        {stats?.recentBookings?.length ? stats.recentBookings.map((booking) => (
                          <div key={booking.id} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-5">
                            <div>
                              <p className="font-black text-slate-900">{booking.propertyName || "Property booking"}</p>
                              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">#{booking.id} • {booking.status} • {booking.paymentStatus}</p>
                            </div>
                            <p className="font-black text-slate-900">₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}</p>
                          </div>
                        )) : <p className="text-sm font-medium text-slate-500">No booking activity yet.</p>}
                      </div>
                    </div>
                    <div className="flex flex-col justify-between rounded-[3rem] bg-slate-900 p-10 text-white shadow-2xl">
                      <div>
                        <h3 className="mb-6 text-xl font-black">Quick Actions</h3>
                        <div className="space-y-3">
                          <button onClick={handleExportCSV} className="flex w-full items-center justify-between rounded-2xl bg-white/5 p-4 text-sm font-bold transition-all hover:bg-white/10">Export Users <Download size={18} /></button>
                          <button onClick={() => toast.success("System refresh triggered")} className="flex w-full items-center justify-between rounded-2xl bg-white/5 p-4 text-sm font-bold transition-all hover:bg-white/10">Refresh Cache <RefreshCw size={18} /></button>
                          <button onClick={() => toast.success("Broadcast notice queued")} className="flex w-full items-center justify-between rounded-2xl bg-white/5 p-4 text-sm font-bold transition-all hover:bg-white/10">Broadcast Alert <Bell size={18} /></button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
              {activeTab === "users" && (
                <motion.div key="users" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <div className="mb-10">
                    <h1 className="text-4xl font-black tracking-tighter text-slate-900">User Access</h1>
                    <p className="mt-2 font-medium text-slate-500">Manage account status and review platform roles.</p>
                  </div>
                  {filteredUsers.length ? (
                    <div className="overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white shadow-sm">
                      <table className="w-full text-left">
                        <thead className="border-b border-slate-100 bg-slate-50"><tr><th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Name & Email</th><th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Role</th><th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Status</th><th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 text-right">Actions</th></tr></thead>
                        <tbody className="divide-y divide-slate-50">
                          {filteredUsers.map((entry) => (
                            <tr key={entry.id} className="transition-colors hover:bg-slate-50/50">
                              <td className="px-8 py-5"><p className="font-bold text-slate-900">{entry.name}</p><p className="text-xs font-medium text-slate-400">{entry.email}</p></td>
                              <td className="px-8 py-5"><span className={`rounded px-2 py-0.5 text-[9px] font-black uppercase ${entry.role === "partner" ? "bg-indigo-50 text-indigo-600" : entry.role === "admin" ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-500"}`}>{entry.role}</span></td>
                              <td className="px-8 py-5 text-sm font-medium text-slate-500">{entry.status}</td>
                              <td className="px-8 py-5 text-right"><button onClick={() => handleUserStatus(entry.id, entry.status)} className={`rounded-lg p-2 transition-all ${entry.status === "Active" ? "text-slate-400 hover:bg-rose-50 hover:text-rose-600" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white"}`}><Ban size={16} /></button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : <EmptyState title="No users found" description="Try clearing your search or wait for new registrations." />}
                </motion.div>
              )}
              {activeTab === "properties" && (
                <motion.div key="properties" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
                  <div className="mb-10">
                    <h1 className="text-4xl font-black tracking-tighter text-slate-900">Platform Inventory</h1>
                    <p className="mt-2 font-medium text-slate-500">Published properties synced from backend inventory.</p>
                  </div>
                  {filteredProperties.length ? (
                    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                      {filteredProperties.map((property) => (
                        <div key={property.id} className="rounded-[2.5rem] border border-slate-100 bg-white p-6 shadow-sm transition-all hover:shadow-xl">
                          <div className="mb-6 flex items-start justify-between"><div className="rounded-2xl bg-blue-50 p-4 text-blue-600"><Building2 size={24} /></div><span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-slate-500">{property.status}</span></div>
                          <h4 className="mb-1 text-lg font-black text-slate-900">{property.name}</h4>
                          <p className="mb-6 text-[10px] font-black uppercase tracking-widest text-slate-400">{property.type} • {property.location}</p>
                          <div className="grid grid-cols-2 gap-4 border-t border-slate-50 py-4">
                            <div><p className="text-[10px] font-black uppercase text-slate-400">Featured</p><p className="text-lg font-black text-slate-900">{property.isFeatured ? "Yes" : "No"}</p></div>
                            <div><p className="text-[10px] font-black uppercase text-slate-400">Owner</p><p className="text-lg font-black text-slate-900">#{property.ownerId}</p></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : <EmptyState title="No properties found" description="Published inventory will appear here." />}
                </motion.div>
              )}
              {activeTab === "bookings" && (
                <motion.div key="bookings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <div className="mb-10">
                    <h1 className="text-4xl font-black tracking-tighter text-slate-900">Booking Ledger</h1>
                    <p className="mt-2 font-medium text-slate-500">System-wide reservation records and payment status.</p>
                  </div>
                  {filteredBookings.length ? (
                    <div className="overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white shadow-sm">
                      <table className="w-full text-left">
                        <thead className="border-b border-slate-100 bg-slate-50"><tr><th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Booking</th><th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Stay Window</th><th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Payment</th><th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 text-right">Amount</th></tr></thead>
                        <tbody className="divide-y divide-slate-50">
                          {filteredBookings.map((booking) => (
                            <tr key={booking.id} className="transition-colors hover:bg-slate-50/50">
                              <td className="px-8 py-5"><p className="font-bold text-slate-900">{booking.propertyName || "Property booking"}</p><p className="text-xs font-medium text-slate-400">#{booking.id} • {booking.status}</p></td>
                              <td className="px-8 py-5 text-sm font-medium text-slate-500">{booking.checkIn} to {booking.checkOut}</td>
                              <td className="px-8 py-5 text-sm font-medium text-slate-500">{booking.paymentStatus}</td>
                              <td className="px-8 py-5 text-right font-black text-slate-900">₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : <EmptyState title="No bookings found" description="Reservation records will appear here." />}
                </motion.div>
              )}
              {activeTab === "settings" && (
                <motion.div key="settings" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
                  <div className="mb-8">
                    <h1 className="text-4xl font-black tracking-tighter text-slate-900">Platform Settings</h1>
                    <p className="mt-2 font-medium text-slate-500">Operational information for this admin session.</p>
                  </div>
                  <div className="grid gap-8 lg:grid-cols-2">
                    <section className="space-y-4 rounded-[3rem] border border-slate-100 bg-white p-10 shadow-sm">
                      <h3 className="text-xl font-black text-slate-900">System Identity</h3>
                      <div className="rounded-2xl bg-slate-50 p-5"><p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Support Email</p><p className="mt-2 font-bold text-slate-900">admin@nilgiris.com</p></div>
                      <div className="rounded-2xl bg-slate-50 p-5"><p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Current Admin</p><p className="mt-2 font-bold text-slate-900">{user?.name}</p></div>
                    </section>
                    <section className="space-y-4 rounded-[3rem] border border-slate-100 bg-white p-10 shadow-sm">
                      <h3 className="text-xl font-black text-slate-900">Environment</h3>
                      <div className="rounded-2xl bg-slate-50 p-5"><p className="text-[10px] font-black uppercase tracking-widest text-slate-400">API Base URL</p><p className="mt-2 font-bold text-slate-900">{import.meta.env.VITE_API_BASE_URL?.trim() || "/api"}</p></div>
                      <div className="rounded-2xl bg-slate-50 p-5"><p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Mode</p><p className="mt-2 font-bold text-slate-900">{import.meta.env.MODE}</p></div>
                    </section>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </main>
    </div>
  );
}

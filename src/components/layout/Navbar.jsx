import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Bus,
  Car,
  ChevronDown,
  Globe,
  Heart,
  Hotel,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Mountain,
  PhoneCall,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const serviceLinks = [
  { name: "Hotels", icon: Hotel, path: "/hotels", color: "text-blue-500" },
  { name: "Packages", icon: Map, path: "/packages", color: "text-emerald-500" },
  { name: "Bus", icon: Bus, path: "/bus", color: "text-orange-500" },
  { name: "Cab", icon: Car, path: "/cab", color: "text-violet-500" },
  { name: "Adventures", icon: Mountain, path: "/adventures", color: "text-rose-500" },
];

const DropdownItem = ({ icon, label, onClick, danger, highlight }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
      danger
        ? "text-rose-500 hover:bg-rose-50 hover-lift"
        : highlight
          ? "bg-blue-50 text-blue-700 hover:bg-blue-100 hover-lift"
          : "text-slate-600 hover:bg-slate-50 hover:text-blue-600 hover-lift"
    }`}
  >
    {icon}
    {label}
  </button>
);

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const userRoleLabel = useMemo(() => {
    if (user?.role === "admin") return "Admin";
    if (user?.role === "partner") return "Partner";
    return "Member";
  }, [user?.role]);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        isScrolled ? "bg-white/85 backdrop-blur-2xl border-b border-slate-200 shadow-lg" : "bg-white/95 border-b border-slate-100"
      }`}
    >
      <AnimatePresence>
        {!isScrolled && (
          <motion.div
            initial={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="hidden md:block border-b border-slate-100"
          >
            <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-widest text-slate-500">
              <div className="flex items-center gap-6">
                <span className="flex items-center gap-1">
                  <Globe size={12} /> Global Editions
                </span>
                {user?.role !== "partner" && (
                  <button onClick={() => navigate("/register")} className="flex items-center gap-1 hover:text-blue-600 transition-colors">
                    <Sparkles size={12} className="text-orange-500" /> List Your Property
                  </button>
                )}
              </div>
              <span className="flex items-center gap-1">
                <PhoneCall size={12} /> 24/7 Support
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-4">
          <button onClick={() => navigate("/")} className="flex items-center gap-3 group">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white px-3 py-2 rounded-2xl font-black text-lg shadow-xl group-hover:scale-105 transition-transform">
              NT
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Nilgiris<span className="text-blue-600">Travel</span>
            </span>
          </button>

          <div className="hidden lg:flex items-center bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/60">
            {serviceLinks.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 hover-lift ${
                    active ? "text-blue-700" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Icon size={18} className={active ? item.color : "text-slate-400"} />
                  {item.name}
                  {active && <motion.div layoutId="activePill" className="absolute inset-0 bg-white border border-slate-200 rounded-xl -z-10 shadow-sm" />}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button onClick={() => navigate("/wishlist")} className="hidden sm:flex p-2.5 text-slate-500 hover:bg-slate-100 rounded-full transition-all relative">
              <Heart size={20} />
            </button>

            {!isAuthenticated ? (
              <button
                onClick={() => navigate("/login")}
                className="hidden sm:flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-black hover:bg-blue-600 transition-all shadow-lg"
              >
                <User size={18} /> Sign In
              </button>
            ) : (
              <div className="relative hidden sm:block">
                <button
                  onClick={() => setUserMenuOpen((open) => !open)}
                  className="flex items-center gap-3 pl-1 pr-3 py-1 bg-white border border-slate-200 rounded-full hover:shadow-md transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xs font-black">
                    {user?.name?.charAt(0) || "U"}
                  </div>
                  <div className="text-left hidden md:block">
                    <p className="text-[10px] font-black text-blue-600 uppercase leading-none">{userRoleLabel}</p>
                    <p className="text-sm font-bold text-slate-800">{user?.name}</p>
                  </div>
                  <ChevronDown size={16} className={`text-slate-400 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-64 bg-white border border-slate-100 rounded-2xl shadow-2xl p-2"
                    >
                      <div className="px-4 py-3 border-b border-slate-50 mb-2">
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">My Account</p>
                        <p className="text-sm font-black text-slate-800 truncate">{user?.email}</p>
                      </div>

                      {user?.role === "admin" && (
                        <DropdownItem icon={<ShieldCheck size={16} className="text-amber-500" />} label="Admin Panel" onClick={() => navigate("/admin-dashboard")} highlight />
                      )}
                      {user?.role === "partner" && (
                        <DropdownItem icon={<LayoutDashboard size={16} className="text-blue-600" />} label="Partner Dashboard" onClick={() => navigate("/partner-dashboard")} highlight />
                      )}

                      <DropdownItem icon={<Briefcase size={16} />} label="My Bookings" onClick={() => navigate("/my-bookings")} />
                      <DropdownItem icon={<Heart size={16} />} label="Wishlist" onClick={() => navigate("/wishlist")} />
                      <DropdownItem icon={<Settings size={16} />} label="Settings" onClick={() => navigate("/settings")} />
                      <div className="h-px bg-slate-50 my-2" />
                      <DropdownItem icon={<LogOut size={16} />} label="Sign Out" onClick={logout} danger />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <button
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="lg:hidden p-2.5 rounded-2xl border border-slate-200 bg-white text-slate-700"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-slate-100 bg-white/95 backdrop-blur-2xl"
          >
            <div className="px-4 py-4 space-y-2">
              {serviceLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.name} to={item.path} className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover-lift transition-all duration-300">
                    <Icon size={18} className="text-slate-400" />
                    {item.name}
                  </Link>
                );
              })}

              <div className="h-px bg-slate-100 my-2" />

              {!isAuthenticated ? (
                <button onClick={() => navigate("/login")} className="w-full px-4 py-3 rounded-2xl bg-slate-900 text-white text-sm font-black">
                  Sign In
                </button>
              ) : (
                <>
                  <div className="px-4 py-3 rounded-2xl bg-slate-50">
                    <p className="text-xs font-black text-blue-600 uppercase">{userRoleLabel}</p>
                    <p className="text-sm font-bold text-slate-900">{user?.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                  </div>

                  {user?.role === "admin" && (
                    <button onClick={() => navigate("/admin-dashboard")} className="w-full text-left px-4 py-3 rounded-2xl text-sm font-bold text-slate-700 hover:bg-slate-50">
                      Admin Panel
                    </button>
                  )}
                  {user?.role === "partner" && (
                    <button onClick={() => navigate("/partner-dashboard")} className="w-full text-left px-4 py-3 rounded-2xl text-sm font-bold text-slate-700 hover:bg-slate-50">
                      Partner Dashboard
                    </button>
                  )}
                  <button onClick={() => navigate("/my-bookings")} className="w-full text-left px-4 py-3 rounded-2xl text-sm font-bold text-slate-700 hover:bg-slate-50">
                    My Bookings
                  </button>
                  <button onClick={() => navigate("/wishlist")} className="w-full text-left px-4 py-3 rounded-2xl text-sm font-bold text-slate-700 hover:bg-slate-50">
                    Wishlist
                  </button>
                  <button onClick={() => navigate("/settings")} className="w-full text-left px-4 py-3 rounded-2xl text-sm font-bold text-slate-700 hover:bg-slate-50">
                    Settings
                  </button>
                  <button onClick={logout} className="w-full text-left px-4 py-3 rounded-2xl text-sm font-bold text-rose-500 hover:bg-rose-50">
                    Sign Out
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

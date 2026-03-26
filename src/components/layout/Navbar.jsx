import React, { useEffect, useMemo, useState, useRef } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase, Bus, Car, ChevronDown, Globe, Heart, Hotel,
  LayoutDashboard, LogOut, Map, Menu, Mountain, PhoneCall,
  Settings, ShieldCheck, Sparkles, User, X, CreditCard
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
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
      danger
        ? "text-rose-500 hover:bg-rose-50"
        : highlight
          ? "bg-blue-50 text-blue-700 hover:bg-blue-100"
          : "text-slate-600 hover:bg-slate-50 hover:text-blue-600"
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const userRoleLabel = useMemo(() => {
    if (user?.role === "admin") return "Administrator";
    if (user?.role === "partner") return "Business Partner";
    return "Traveler Member";
  }, [user?.role]);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        isScrolled 
          ? "bg-white/80 backdrop-blur-2xl border-b border-slate-200 shadow-xl" 
          : "bg-white border-b border-slate-100"
      }`}
    >
      {/* --- TOP UTILITY BAR --- */}
      <AnimatePresence>
        {!isScrolled && (
          <motion.div
            initial={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="hidden md:block border-b border-slate-100 bg-slate-50/50 overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              <div className="flex items-center gap-8">
                <span className="flex items-center gap-1.5"><Globe size={12} className="text-blue-500" /> Global Editions</span>
                {!user?.isPartner && (
                  <button onClick={() => navigate("/register")} className="flex items-center gap-1.5 hover:text-blue-600 transition-colors group">
                    <Sparkles size={12} className="text-orange-400 group-hover:rotate-12 transition-transform" /> List Property
                  </button>
                )}
              </div>
              <span className="flex items-center gap-1.5"><PhoneCall size={12} /> 24/7 Support: +91 000 000 0000</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          
          {/* LOGO */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <div className="bg-blue-600 text-white w-10 h-10 flex items-center justify-center rounded-2xl font-black text-xl shadow-lg shadow-blue-200 group-hover:rotate-6 transition-transform">
              NT
            </div>
            <span className="text-2xl font-black tracking-tighter text-slate-900 hidden sm:block">
              Nilgiris<span className="text-blue-600">Travel</span>
            </span>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden lg:flex items-center bg-slate-100/50 p-1 rounded-2xl border border-slate-200/50">
            {serviceLinks.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) => `
                  relative flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300
                  ${isActive ? "text-blue-700 bg-white shadow-sm border border-slate-200" : "text-slate-400 hover:text-slate-900"}
                `}
              >
                <item.icon size={16} className={location.pathname === item.path ? item.color : "text-slate-300"} />
                {item.name}
              </NavLink>
            ))}
          </div>

          {/* USER ACTIONS */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/wishlist" className="hidden sm:flex p-3 text-slate-400 hover:bg-slate-50 hover:text-rose-500 rounded-xl transition-all">
              <Heart size={20} />
            </Link>

            {!isAuthenticated ? (
              <button
                onClick={() => navigate("/login")}
                className="btn-premium px-8 py-3 text-[10px] font-black uppercase tracking-widest"
              >
                Sign In
              </button>
            ) : (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-3 pl-1.5 pr-4 py-1.5 bg-white border border-slate-200 rounded-full hover:shadow-xl transition-all active:scale-95"
                >
                  <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-black shadow-inner">
                    {user?.name?.charAt(0)}
                  </div>
                  <div className="text-left hidden md:block">
                    <p className="text-[9px] font-black text-blue-600 uppercase leading-none mb-1">{userRoleLabel}</p>
                    <p className="text-sm font-black text-slate-800 leading-none">{user?.name?.split(' ')[0]}</p>
                  </div>
                  <ChevronDown size={14} className={`text-slate-400 transition-transform duration-300 ${userMenuOpen ? "rotate-180" : ""}`} />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 15, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 15, scale: 0.95 }}
                      className="absolute right-0 mt-4 w-72 bg-white border border-slate-100 rounded-[2rem] shadow-2xl p-3 z-[60]"
                    >
                      <div className="px-5 py-4 border-b border-slate-50 mb-2">
                        <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest mb-1">Account</p>
                        <p className="text-sm font-black text-slate-800 truncate">{user?.email}</p>
                      </div>

                      <div className="space-y-1">
                        {user?.role === "admin" && (
                          <DropdownItem icon={<ShieldCheck size={18} className="text-amber-500" />} label="Admin Dashboard" onClick={() => navigate("/admin-dashboard")} highlight />
                        )}
                        {user?.role === "partner" && (
                          <DropdownItem icon={<LayoutDashboard size={18} className="text-blue-600" />} label="Partner Portal" onClick={() => navigate("/partner-dashboard")} highlight />
                        )}
                        <DropdownItem icon={<Briefcase size={18} />} label="My Bookings" onClick={() => navigate("/my-bookings")} />
                        <DropdownItem icon={<Heart size={18} />} label="Wishlist" onClick={() => navigate("/wishlist")} />
                        <DropdownItem icon={<Settings size={18} />} label="Settings" onClick={() => navigate("/settings")} />
                        <div className="h-px bg-slate-100 my-2 mx-3" />
                        <DropdownItem icon={<LogOut size={18} />} label="Logout" onClick={logout} danger />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-3 rounded-2xl border border-slate-200 bg-white text-slate-700"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-slate-100 bg-white overflow-hidden"
          >
            <div className="px-6 py-8 space-y-6">
              <div className="grid grid-cols-2 gap-3">
                {serviceLinks.map((item) => (
                  <Link key={item.name} to={item.path} className="flex flex-col items-center gap-3 p-6 rounded-3xl bg-slate-50 hover:bg-blue-50 transition-all border border-transparent hover:border-blue-100">
                    <item.icon size={28} className={item.color} />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-700">{item.name}</span>
                  </Link>
                ))}
              </div>
              {!isAuthenticated ? (
                <button onClick={() => navigate("/login")} className="w-full py-5 rounded-[1.5rem] bg-slate-900 text-white font-black uppercase tracking-widest text-xs">Sign In</button>
              ) : (
                <div className="bg-slate-900 rounded-[2rem] p-6 text-white">
                  <p className="text-sm font-black mb-4">Welcome, {user?.name}</p>
                  <div className="grid grid-cols-1 gap-2">
                    <button onClick={() => navigate("/my-bookings")} className="w-full text-left py-3 px-4 text-xs font-black uppercase bg-white/5 rounded-xl">My Bookings</button>
                    <button onClick={logout} className="w-full text-left py-3 px-4 text-xs font-black uppercase text-rose-400 bg-white/5 rounded-xl">Logout</button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
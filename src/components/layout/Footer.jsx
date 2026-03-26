import React from "react";
import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Instagram, Facebook, Twitter } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <div className="text-2xl font-black text-white tracking-tighter">
              Nilgiris<span className="text-blue-500">Travel</span>
            </div>
            <p className="text-sm leading-relaxed">
              Premium gateway to the Blue Mountains. Curated stays, verified transit, and bespoke experiences.
            </p>
            <div className="flex gap-4">
              <SocialIcon icon={<Instagram size={18}/>} />
              <SocialIcon icon={<Facebook size={18}/>} />
              <SocialIcon icon={<Twitter size={18}/>} />
            </div>
          </div>

          <FooterColumn title="Explore" links={[
            { n: "Luxury Hotels", p: "/hotels" },
            { n: "Bus Services", p: "/bus" },
            { n: "Private Cabs", p: "/cab" },
            { n: "Packages", p: "/packages" }
          ]} />

          <FooterColumn title="Support" links={[
            { n: "Help Center", p: "/help" },
            { n: "Cancellation", p: "/policy" },
            { n: "Privacy", p: "/privacy" },
            { n: "Terms", p: "/terms" }
          ]} />

          <div className="space-y-6">
            <h4 className="text-white font-black uppercase text-xs tracking-widest">Contact Office</h4>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-sm"><Mail size={16} className="text-blue-500"/> hello@nilgiris.travel</li>
              <li className="flex items-center gap-3 text-sm"><Phone size={16} className="text-blue-500"/> +91 000 000 0000</li>
              <li className="flex items-center gap-3 text-sm"><MapPin size={16} className="text-blue-500"/> Ooty, Tamil Nadu</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-white/5 pt-10 text-center">
          <p className="text-[10px] font-bold uppercase tracking-widest">© {new Date().getFullYear()} Nilgiris Travel Pvt Ltd. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

const FooterColumn = ({ title, links }) => (
  <div className="space-y-6">
    <h4 className="text-white font-black uppercase text-xs tracking-widest">{title}</h4>
    <ul className="space-y-3">
      {links.map(l => (
        <li key={l.n}><Link to={l.p} className="text-sm hover:text-blue-400 transition-colors">{l.n}</Link></li>
      ))}
    </ul>
  </div>
);

const SocialIcon = ({ icon }) => (
  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all cursor-pointer">
    {icon}
  </div>
);
import React, { useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, ChevronRight, ShieldCheck, Mail, 
  ExternalLink, BookOpen, Scale, LifeBuoy, 
  FileText, ShieldAlert, Map as MapIcon, Info
} from "lucide-react";

const content = {
  about: {
    title: "About Nilgiris Travel",
    icon: <Info />,
    subtitle: "A modern travel platform for stays, routes, and experiences across the Blue Mountains.",
    sections: [
      { heading: "What We Do", body: "Nilgiris Travel brings verified stays, curated packages, ground transport, and local experiences into one traveler-focused platform designed for Ooty, Coonoor, Kotagiri, and nearby hill destinations." },
      { heading: "Our Mission", body: "We focus on reliable listings, clean booking flows, and clear journey planning so travelers can move from discovery to confirmation with zero friction." },
    ],
  },
  careers: {
    title: "Careers",
    icon: <BookOpen />,
    subtitle: "We are building travel infrastructure for the Nilgiris region.",
    sections: [
      { heading: "Open Roles", body: "Current hiring is paused in this demo build, but product, operations, and support roles will be listed here when recruitment opens." },
      { heading: "Culture", body: "We believe in sustainable tourism that respects the fragile ecosystem of the Western Ghats." },
    ],
  },
  help: {
    title: "Help Center",
    icon: <LifeBuoy />,
    subtitle: "Answers for bookings, cancellations, and account support.",
    sections: [
      { heading: "Support Contact", body: "Email hello@nilgiristravel.com or call +91 98765 43210 for direct assistance with active bookings." },
      { heading: "FAQ", body: "Most issues regarding bus seats or hotel check-ins are resolved within 2 hours by our local concierge." },
    ],
  },
  terms: {
    title: "Terms of Use",
    icon: <Scale />,
    subtitle: "Platform usage terms for travelers and partners.",
    sections: [
      { heading: "Usage", body: "Users must provide accurate booking details, maintain valid contact information, and avoid misuse of the platform inventory." },
      { heading: "Availability", body: "Pricing and availability are live synced. Final confirmation depends on provider acceptance." },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    icon: <ShieldCheck />,
    subtitle: "How traveler and partner information is handled.",
    sections: [
      { heading: "Data Collection", body: "We store profile details, booking metadata, and travel preferences needed to operate reservations." },
      { heading: "Security", body: "All payment data is handled through encrypted 256-bit SSL sessions and never stored on our local servers." },
    ],
  },
  cancellation: {
    title: "Cancellations",
    icon: <ShieldAlert />,
    subtitle: "General guidance for refunds and trip changes.",
    sections: [
      { heading: "Stay Policy", body: "Hotel cancellations depend on individual property rules, typically offering free refunds 48-72 hours before check-in." },
      { heading: "Transport Policy", body: "Bus and Cab cancellations must be made at least 12 hours prior to departure for eligible refunds." },
    ],
  },
};

// Wiring: Side links for the "Resource Hub" feel
const relatedLinks = [
  { label: "About Us", slug: "about" },
  { label: "Help Center", slug: "help" },
  { label: "Terms of Use", slug: "terms" },
  { label: "Privacy Policy", slug: "privacy" },
  { label: "Cancellation", slug: "cancellation" },
];

export default function InfoPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  // WIRING: Reset scroll when slug changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const page = content[slug] || {
    title: "Resource Not Found",
    subtitle: "The requested document could not be located.",
    sections: [],
    icon: <ShieldAlert />
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 pt-24 md:pt-32">
      <div className="mx-auto max-w-7xl px-6">
        
        {/* --- NAVIGATION BREADCRUMBS --- */}
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-8">
          <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
          <ChevronRight size={10} />
          <span className="text-slate-900">Resources</span>
          <ChevronRight size={10} />
          <span className="text-blue-600">{page.title}</span>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 items-start">
          
          {/* --- LEFT SIDEBAR: QUICK NAV --- */}
          <aside className="lg:col-span-3 sticky top-32 hidden lg:block">
            <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6 px-2">Documentation</h3>
              <nav className="space-y-1">
                {relatedLinks.map((link) => (
                  <Link
                    key={link.slug}
                    to={`/info/${link.slug}`}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                      slug === link.slug 
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
                        : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
                    }`}
                  >
                    {link.label}
                    {slug === link.slug && <ChevronRight size={14} />}
                  </Link>
                ))}
              </nav>

              <div className="mt-8 pt-8 border-t border-slate-100">
                 <div className="bg-slate-900 rounded-2xl p-5 text-white shadow-xl">
                    <p className="text-[10px] font-black uppercase text-blue-400 mb-2">Need Help?</p>
                    <p className="text-xs font-medium text-slate-400 leading-relaxed mb-4">Our support team is available 24/7 for travelers.</p>
                    <a href="mailto:hello@nilgiristravel.com" className="flex items-center gap-2 text-xs font-black hover:text-blue-400 transition-colors">
                      <Mail size={14} /> Contact us
                    </a>
                 </div>
              </div>
            </div>
          </aside>

          {/* --- MAIN CONTENT AREA --- */}
          <main className="lg:col-span-9">
            <motion.div 
              key={slug}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* Header Card */}
              <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden mb-8">
                <div className="bg-slate-900 px-8 md:px-12 py-12 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -mr-20 -mt-20" />
                  
                  <div className="relative z-10">
                    <div className="mb-6 w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg">
                      {page.icon}
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">{page.title}</h1>
                    <p className="text-lg text-slate-400 max-w-2xl leading-relaxed">{page.subtitle}</p>
                  </div>
                </div>

                <div className="p-8 md:p-12 space-y-10">
                  {page.sections.map((section, idx) => (
                    <section key={idx} className="group">
                      <h2 className="text-xl font-black text-slate-900 mb-4 flex items-center gap-3">
                        <span className="w-1.5 h-6 bg-blue-600 rounded-full group-hover:scale-y-125 transition-transform" />
                        {section.heading}
                      </h2>
                      <div className="bg-slate-50 rounded-[2rem] p-6 md:p-8 border border-slate-100 group-hover:border-blue-100 transition-colors">
                        <p className="text-slate-600 leading-relaxed text-lg">{section.body}</p>
                      </div>
                    </section>
                  ))}

                  {/* Wiring for an empty state */}
                  {!page.sections.length && (
                    <div className="text-center py-20">
                      <ShieldAlert size={48} className="mx-auto text-slate-200 mb-4" />
                      <p className="text-slate-500 font-bold uppercase tracking-widest">Document Content Unavailable</p>
                      <Link to="/" className="mt-6 inline-block text-blue-600 font-black hover:underline">Return to Home</Link>
                    </div>
                  )}
                </div>

                {/* Footer of the content card */}
                <div className="bg-slate-50 px-8 md:px-12 py-6 border-t border-slate-100 flex flex-wrap justify-between items-center gap-4">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Last updated: March 2026</p>
                  <div className="flex gap-4">
                    <button onClick={() => window.print()} className="text-[10px] font-black uppercase text-blue-600 hover:text-blue-700 flex items-center gap-1">
                      <ExternalLink size={12} /> Print Document
                    </button>
                  </div>
                </div>
              </div>

              {/* Mobile-only quick links */}
              <div className="lg:hidden grid grid-cols-2 gap-3 mb-10">
                 {relatedLinks.slice(0, 4).map(l => (
                   <Link key={l.slug} to={`/info/${l.slug}`} className="bg-white p-4 rounded-2xl border border-slate-200 text-xs font-black uppercase text-slate-600 text-center">
                      {l.label}
                   </Link>
                 ))}
              </div>
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}
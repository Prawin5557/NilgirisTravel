import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Zap,
  Award,
  Globe,
} from "lucide-react";

const companyLinks = [
  { label: "About Us", to: "/info/about" },
  { label: "Careers", to: "/info/careers" },
  { label: "Blog", to: "/info/blog" },
  { label: "Press", to: "/info/press" },
  { label: "Investor Relations", to: "/info/investor" },
];

const exploreLinks = [
  { label: "Luxury Hotels", to: "/hotels" },
  { label: "Holiday Packages", to: "/packages" },
  { label: "Bus Services", to: "/bus" },
  { label: "Private Cabs", to: "/cab" },
  { label: "Adventures", to: "/adventures" },
];

const supportLinks = [
  { label: "Help Center", to: "/info/help" },
  { label: "Cancellation", to: "/info/cancellation" },
  { label: "Terms", to: "/info/terms" },
  { label: "Privacy Policy", to: "/info/privacy" },
  { label: "Refund Policy", to: "/info/refund" },
];

const socialLinks = [
  { label: "Facebook", href: "https://www.facebook.com/", icon: Facebook },
  { label: "Instagram", href: "https://www.instagram.com/", icon: Instagram },
  { label: "Twitter", href: "https://x.com/", icon: Twitter },
  { label: "LinkedIn", href: "https://www.linkedin.com/", icon: Linkedin },
];

const appLinks = {
  playstore: "https://play.google.com/store",
  appstore: "https://www.apple.com/app-store/",
};

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState("");

  const containerVariants = useMemo(
    () => ({
      hidden: { opacity: 0, y: 20 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, staggerChildren: 0.1 },
      },
    }),
    [],
  );

  const itemVariants = useMemo(
    () => ({
      hidden: { opacity: 0, y: 10 },
      visible: { opacity: 1, y: 0 },
    }),
    [],
  );

  const handleNewsletterSubmit = (event) => {
    event.preventDefault();

    if (!email.trim()) {
      toast.error("Enter your email address.");
      return;
    }

    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!valid) {
      toast.error("Enter a valid email address.");
      return;
    }

    const key = "nilgiris_newsletter_subscribers";
    const current = JSON.parse(localStorage.getItem(key) || "[]");
    if (!current.includes(email.toLowerCase())) {
      localStorage.setItem(key, JSON.stringify([...current, email.toLowerCase()]));
    }
    setEmail("");
    toast.success("You are subscribed to Nilgiris Travel updates.");
  };

  return (
    <footer className="mt-20 bg-[#020617] font-sans text-gray-400 selection:bg-blue-500/30">
      <div className="relative overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-indigo-600/10" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 py-12">
          <div className="flex flex-col items-center justify-between gap-10 lg:flex-row">
            <div className="text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-blue-400"
              >
                <Zap size={14} /> New Experience
              </motion.div>
              <h2 className="mb-3 text-3xl font-extrabold text-white md:text-4xl">
                Experience Nilgiris on the go.
              </h2>
              <p className="max-w-xl text-lg text-gray-400">
                Get the app for exclusive mobile deals and live trip updates across stays, buses, cabs, and local experiences.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              <AppButton type="playstore" />
              <AppButton type="appstore" />
            </div>
          </div>
        </div>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="mx-auto max-w-7xl px-6 py-20"
      >
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
          <motion.div variants={itemVariants} className="lg:col-span-1">
            <div className="mb-6 flex items-center gap-2">
              <div className="rounded-lg bg-blue-600 p-1.5 text-sm font-bold text-white">NT</div>
              <span className="text-xl font-bold tracking-tight text-white">Nilgiris<span className="text-blue-500">Travel</span></span>
            </div>
            <p className="mb-8 text-sm leading-relaxed text-gray-500">
              A modern travel platform for the Blue Mountains, built for premium stays, seamless transport, and curated local experiences.
            </p>
            <div className="flex gap-4">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <motion.a
                  key={label}
                  whileHover={{ y: -3, color: "#fff" }}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="rounded-full bg-white/5 p-2 transition-all duration-300 hover:bg-blue-600"
                >
                  <Icon size={18} />
                </motion.a>
              ))}
            </div>
          </motion.div>

          <FooterColumn title="Company" links={companyLinks} itemVariants={itemVariants} />
          <FooterColumn title="Explore" links={exploreLinks} itemVariants={itemVariants} />
          <FooterColumn title="Support" links={supportLinks} itemVariants={itemVariants} />

          <motion.div variants={itemVariants} className="lg:col-span-1">
            <h3 className="mb-6 text-sm font-bold uppercase tracking-widest text-white">Stay Updated</h3>
            <form onSubmit={handleNewsletterSubmit} className="group relative">
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter email"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 pr-12 text-sm text-white transition-all focus:border-blue-500 focus:outline-none"
              />
              <button type="submit" className="absolute right-2 top-2 rounded-lg bg-blue-600 p-1.5 text-white transition-colors hover:bg-blue-500">
                <ArrowRight size={18} />
              </button>
            </form>

            <div className="mt-8 space-y-4">
              <ContactItem icon={<Phone size={16} />} text="+91 98765 43210" href="tel:+919876543210" />
              <ContactItem icon={<Mail size={16} />} text="hello@nilgiristravel.com" href="mailto:hello@nilgiristravel.com" />
              <ContactItem icon={<MapPin size={16} />} text="Ooty, Tamil Nadu" href="https://maps.google.com/?q=Ooty,Tamil Nadu" external />
            </div>
          </motion.div>
        </div>
      </motion.div>

      <div className="border-y border-white/5 bg-white/[0.02] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-6 md:flex-row">
          <div className="flex items-center gap-8 opacity-70 grayscale transition-all duration-500 hover:grayscale-0">
            <TrustBadge icon={<ShieldCheck size={20} />} text="Secure Payments" />
            <TrustBadge icon={<Award size={20} />} text="Award Winning" />
            <TrustBadge icon={<Globe size={20} />} text="Verified Stays" />
          </div>

          <div className="flex items-center gap-4">
            {["Visa", "Mastercard", "UPI", "PayPal"].map((pay) => (
              <span key={pay} className="rounded border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                {pay}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8 grid grid-cols-1 gap-8 text-[11px] font-medium uppercase tracking-wider text-gray-600 md:grid-cols-2">
          <p className="leading-relaxed">
            Leading travel portal for <span className="text-gray-400">Ooty, Coonoor, Kotagiri & Gudalur</span>.
            Verified stays, mountain transport, and curated local itineraries.
          </p>
          <p className="leading-relaxed md:text-right">
            Popular: Ooty Honeymoon Packages • Nilgiris Mountain Railway Planning •
            Mudumalai Safari Stays • Avalanche Lake Tours.
          </p>
        </div>

        <div className="flex flex-col items-center justify-between border-t border-white/5 pt-8 text-xs text-gray-500 md:flex-row">
          <p>© {currentYear} Nilgiris Travel Private Limited. All rights reserved.</p>
          <div className="mt-4 flex gap-6 md:mt-0">
            <Link to="/info/sitemap" className="transition-colors hover:text-white">Site Map</Link>
            <Link to="/info/safety" className="transition-colors hover:text-white">Safety Guidelines</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

const FooterColumn = ({ title, links, itemVariants }) => (
  <motion.div variants={itemVariants}>
    <h3 className="mb-6 text-sm font-bold uppercase tracking-widest text-white">{title}</h3>
    <ul className="space-y-3">
      {links.map((link) => (
        <li key={link.label}>
          <Link to={link.to} className="inline-block text-sm transition-all duration-300 hover:translate-x-1 hover:text-blue-400">
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  </motion.div>
);

const ContactItem = ({ icon, text, href, external = false }) => {
  const props = external ? { target: "_blank", rel: "noreferrer" } : {};

  return (
    <a href={href} {...props} className="group flex items-center gap-3 text-sm">
      <span className="text-blue-500 transition-transform group-hover:scale-110">{icon}</span>
      <span className="transition-colors group-hover:text-white">{text}</span>
    </a>
  );
};

const TrustBadge = ({ icon, text }) => (
  <div className="flex items-center gap-2">
    {icon}
    <span className="text-[10px] font-bold uppercase tracking-widest">{text}</span>
  </div>
);

const AppButton = ({ type }) => (
  <a
    href={appLinks[type]}
    target="_blank"
    rel="noreferrer"
    className="flex -translate-y-0 items-center gap-3 rounded-xl bg-white px-5 py-2.5 text-black shadow-xl transition-all duration-300 hover:-translate-y-1 hover:bg-gray-200"
  >
    {type === "playstore" ? (
      <>
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-black">
          <div className="h-3 w-3 rotate-45 bg-blue-500" />
        </div>
        <div className="text-left">
          <p className="text-[10px] font-bold uppercase leading-none">Get it on</p>
          <p className="text-sm font-black leading-tight">Google Play</p>
        </div>
      </>
    ) : (
      <>
        <div className="flex h-6 w-6 items-center justify-center">
          <svg viewBox="0 0 384 512" width="20" fill="currentColor"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 21.8-88.5 21.8-11.4 0-51.1-20.8-83.6-20.1-42.9.6-82.7 24.5-104.7 62.7-45.3 78.1-11.6 193.8 32 256.4 21.4 30.7 46.2 65.2 79.4 64 32-1.2 44.1-20.5 82.9-20.5 38.8 0 49.9 20.5 83.5 19.8 34.6-.7 56-31.2 77.2-61.9 24.3-35.2 33.9-69.1 34.3-70.8-11-4.8-81.2-31.1-81.7-122.8zm-65-212c17.2-20.7 28.5-49.4 25.3-78.2-24.7 1-54.7 16.3-72.4 37.1-15.9 18.5-29.8 47.9-26 76.1 27.4 2.1 55.9-14.3 73.1-35z"/></svg>
        </div>
        <div className="text-left">
          <p className="text-[10px] font-bold uppercase leading-none">Download on the</p>
          <p className="text-sm font-black leading-tight">App Store</p>
        </div>
      </>
    )}
  </a>
);

export default Footer;

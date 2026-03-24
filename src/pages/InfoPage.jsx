import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ChevronRight, ShieldCheck } from "lucide-react";

const content = {
  about: {
    title: "About Nilgiris Travel",
    subtitle: "A modern travel platform for stays, routes, and experiences across the Blue Mountains.",
    sections: [
      {
        heading: "What We Do",
        body:
          "Nilgiris Travel brings verified stays, curated packages, ground transport, and local experiences into one traveler-focused platform designed for Ooty, Coonoor, Kotagiri, and nearby hill destinations.",
      },
      {
        heading: "Why Travelers Use Us",
        body:
          "We focus on reliable listings, clean booking flows, and clear journey planning so travelers can compare options faster and move from discovery to confirmation with less friction.",
      },
    ],
  },
  careers: {
    title: "Careers",
    subtitle: "We are building travel infrastructure for the Nilgiris region.",
    sections: [
      {
        heading: "Open Roles",
        body:
          "Current hiring is paused in this demo build, but product, operations, partner success, and travel support roles will be listed here when recruitment opens.",
      },
      {
        heading: "How To Reach Us",
        body:
          "Send your profile and area of interest to hello@nilgiristravel.com. We review relevant applications for future openings.",
      },
    ],
  },
  blog: {
    title: "Travel Journal",
    subtitle: "Destination stories, seasonal routes, and planning advice.",
    sections: [
      {
        heading: "Editorial Focus",
        body:
          "This section will host destination guides, local travel recommendations, booking advice, and partner spotlights for travelers planning visits across the Nilgiris.",
      },
    ],
  },
  press: {
    title: "Press",
    subtitle: "Brand materials and media contact information.",
    sections: [
      {
        heading: "Media Enquiries",
        body:
          "For interviews, product announcements, media kits, or brand references, contact hello@nilgiristravel.com with your publication and deadline.",
      },
    ],
  },
  investor: {
    title: "Investor Relations",
    subtitle: "Company updates and business overview.",
    sections: [
      {
        heading: "Current Status",
        body:
          "This client delivery build does not publish live investor materials. Formal business updates and investor communications can be added here when needed.",
      },
    ],
  },
  help: {
    title: "Help Center",
    subtitle: "Answers for bookings, cancellations, and account support.",
    sections: [
      {
        heading: "Common Support Topics",
        body:
          "Use this page for help with sign-in, bookings, transport reservations, payment guidance, refunds, and property or partner queries.",
      },
      {
        heading: "Support Contact",
        body:
          "Email hello@nilgiristravel.com or call +91 98765 43210 for direct assistance.",
      },
    ],
  },
  cancellation: {
    title: "Cancellation Policy",
    subtitle: "General cancellation guidance for travel products on the platform.",
    sections: [
      {
        heading: "Stays",
        body:
          "Stay cancellations depend on property rules. Listings should clearly state refund windows and penalties before confirmation.",
      },
      {
        heading: "Transport",
        body:
          "Bus and cab cancellation timelines vary by operator and booking stage. Confirm details during checkout before payment.",
      },
    ],
  },
  terms: {
    title: "Terms of Use",
    subtitle: "Platform usage terms for travelers and partners.",
    sections: [
      {
        heading: "Usage",
        body:
          "Users must provide accurate booking details, maintain valid contact information, and avoid misuse of the platform, listings, or partner inventory.",
      },
      {
        heading: "Availability",
        body:
          "Pricing, availability, and partner content may change. Final confirmation depends on successful reservation processing and provider acceptance where applicable.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    subtitle: "How traveler and partner information is handled.",
    sections: [
      {
        heading: "Information Collected",
        body:
          "The platform may store profile details, booking metadata, support interactions, and travel preferences needed to operate reservations and account features.",
      },
      {
        heading: "Purpose",
        body:
          "Data is used to manage bookings, improve service quality, support operations, and enable communication related to account and reservation activity.",
      },
    ],
  },
  refund: {
    title: "Refund Policy",
    subtitle: "How refunds are processed when cancellations are eligible.",
    sections: [
      {
        heading: "Refund Processing",
        body:
          "Refund eligibility depends on the product and cancellation window. Approved refunds are processed back to the original payment method after confirmation.",
      },
    ],
  },
  sitemap: {
    title: "Site Map",
    subtitle: "Quick navigation across the product.",
    sections: [
      {
        heading: "Core Pages",
        body:
          "Home, Hotels, Packages, Bus, Cab, Adventures, Details, Login, Register, Wishlist, My Bookings, Settings, Admin Dashboard, and Partner Dashboard.",
      },
    ],
  },
  safety: {
    title: "Safety Guidelines",
    subtitle: "Basic guidance for smooth and safe travel experiences.",
    sections: [
      {
        heading: "Before Departure",
        body:
          "Carry valid ID, verify booking details in advance, arrive early for transport pickups, and keep emergency contact information accessible.",
      },
      {
        heading: "During Your Trip",
        body:
          "Use verified operators, confirm contact details with hosts or drivers, and report issues through support channels if anything looks incorrect.",
      },
    ],
  },
};

export default function InfoPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const page = content[slug] || {
    title: "Page Not Found",
    subtitle: "The requested footer page does not exist.",
    sections: [],
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 pt-40">
      <div className="mx-auto max-w-5xl px-6">
        <button
          onClick={() => navigate(-1)}
          className="mb-8 flex items-center gap-2 text-sm font-bold text-slate-500 transition-colors hover:text-blue-600"
        >
          <ArrowLeft size={18} /> Back
        </button>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white shadow-sm">
          <div className="bg-slate-900 px-8 py-10 text-white">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-blue-300">
              <ShieldCheck size={14} /> Footer Resource
            </div>
            <h1 className="text-4xl font-black tracking-tight">{page.title}</h1>
            <p className="mt-3 max-w-2xl text-slate-300">{page.subtitle}</p>
          </div>

          <div className="space-y-8 px-8 py-10">
            {page.sections.map((section) => (
              <section key={section.heading} className="rounded-[1.75rem] border border-slate-100 bg-slate-50 p-6">
                <h2 className="mb-3 flex items-center gap-2 text-xl font-black text-slate-900">
                  <ChevronRight size={18} className="text-blue-600" />
                  {section.heading}
                </h2>
                <p className="leading-relaxed text-slate-600">{section.body}</p>
              </section>
            ))}

            {!page.sections.length && (
              <div className="rounded-[1.75rem] border border-slate-100 bg-slate-50 p-6 text-slate-600">
                This page is not available.
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

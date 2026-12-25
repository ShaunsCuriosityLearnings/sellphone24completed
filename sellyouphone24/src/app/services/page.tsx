import { api } from "@/lib/api";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Our Buyback Services",
  description:
    "Explore the electronic devices we buy. Sell your used mobile phones, iPads, Android tablets, Apple Watches, and Galaxy Watches for top value.",
  openGraph: {
    title: "Our Buyback Services | SellPhoneCash",
    description:
      "Explore the electronic devices we buy. Sell your used mobile phones, iPads, Android tablets, Apple Watches, and Galaxy Watches for top value.",
    url: "https://www.sellphonecash.com/services",
    siteName: "SellPhoneCash",
    type: "website",
  },
};

const ServicesPage = async () => {
  const categories = await api.getCategories();

  return (
    <div
      className="w-full py-8 sm:py-12 pb-16"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(15, 23, 42, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.03) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-[11px] font-bold uppercase tracking-wider">
              What we buy
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight leading-[1.08]">
              Select Your{" "}
              <span className="block text-emerald-700">Device Category</span>
            </h1>
          </div>

          <div className="max-w-sm space-y-3">
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              We buy a wide range of mobile electronics in the UAE. Select a category below to view the brands and models we accept.
            </p>
            <Link
              href="/sell-any-device"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-slate-950 hover:bg-emerald-700 text-white text-xs font-semibold transition"
            >
              Get instant quote
            </Link>
          </div>
        </div>

        {/* Category Grid: 2 cards on mobile & tablet, 4 cards on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {categories.map((cat, idx) => {
            const num = String(idx + 1).padStart(2, "0");
            return (
              <Link
                key={cat.id || cat._id || cat.slug}
                href={`/services/${cat.slug}`}
                className="group relative bg-white border border-slate-200/90 hover:border-emerald-500/60 focus-visible:border-emerald-600 focus-visible:outline-none rounded-2xl overflow-hidden flex flex-col shadow-xs hover:shadow-md transition-all duration-200"
              >
                {/* Image Area: Fixed height 180px mobile/tablet, 320px desktop, object-cover */}
                <div className="relative w-full h-[180px] lg:h-[320px] bg-white overflow-hidden">
                  <span
                    aria-hidden="true"
                    className="hidden sm:inline-block absolute top-3 left-3 z-10 text-xs font-bold text-slate-500 bg-white/85 px-1.5 py-0.5 rounded"
                  >
                    {num}.
                  </span>

                  {cat.image && (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading={idx < 4 ? "eager" : "lazy"}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}

                  {/* Description Overlay on desktop hover / keyboard focus (always in DOM for SEO) */}
                  <div className="absolute inset-0 z-20 bg-slate-950/80 text-white p-4 sm:p-5 flex items-end opacity-0 pointer-events-none lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100 transition-opacity duration-200">
                    <p className="text-xs sm:text-sm leading-relaxed text-white/95">
                      {cat.description}
                    </p>
                  </div>
                </div>

                {/* Card Footer: Category Name & Arrow */}
                <div className="px-3.5 py-3 sm:px-4 sm:py-3.5 bg-white border-t border-slate-100 flex items-center justify-between gap-2">
                  <h2 className="text-xs sm:text-sm lg:text-base font-bold text-slate-950 group-hover:text-emerald-700 transition-colors truncate">
                    Sell {cat.name}
                  </h2>
                  <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-700 group-hover:bg-emerald-600 text-white flex items-center justify-center shrink-0 transition-colors">
                    <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Bottom Support Banner */}
        <div className="rounded-3xl bg-[#064e3b] text-white p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-5 shadow-sm">
          <div className="space-y-1.5 text-center md:text-left">
            <h3 className="text-lg sm:text-2xl font-bold">
              Don&apos;t see your device listed?
            </h3>
            <p className="text-xs sm:text-sm text-white/80 max-w-xl">
              We are constantly expanding our supported buyback catalogs. Get in touch with our Support team with your device specifications and we&apos;ll send you a custom offer.
            </p>
          </div>
          <Link
            href="/contact"
            className="w-full md:w-auto inline-flex items-center justify-center px-6 py-3 rounded-full bg-white hover:bg-slate-100 text-slate-950 text-xs sm:text-sm font-semibold transition whitespace-nowrap shrink-0"
          >
            Contact support
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;

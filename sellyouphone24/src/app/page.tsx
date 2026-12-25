import type { Metadata } from "next";
import HeroSection from "@/components/HeroSection";
import HomeRedesignClient from "@/components/HomeRedesignClient";
import HomeVideosSection from "@/components/HomeVideosSection";
import Link from "next/link";

export const metadata: Metadata = {
  title: {
    absolute: "SellPhoneCash | Sell Used Mobile Devices for Instant Cash in UAE",
  },
  description:
    "Get instant online valuations and free doorstep pickup in Dubai for your used iPhone, Samsung Galaxy, MacBook, iPad, or smartwatch. Cash paid on the spot.",
  alternates: {
    canonical: "https://www.sellphonecash.com",
  },
  openGraph: {
    title: "SellPhoneCash | Sell Used Mobile Devices for Instant Cash in UAE",
    description:
      "Get instant online valuations and free doorstep pickup in Dubai for your used iPhone, Samsung Galaxy, MacBook, iPad, or smartwatch.",
    url: "https://www.sellphonecash.com",
    siteName: "SellPhoneCash",
    type: "website",
  },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function Home() {
  return (
    <div className="w-full bg-slate-50/70 pb-12 space-y-10 sm:space-y-12">
      {/* 1. Full-width 3-slide Hero + Overlapping QuickEvaluationWidget */}
      <HeroSection />

      {/* 2–10. Trust numbers, 3 Colour Cards, Categories, 3 Steps, Popular Devices, Why Sell, Buying Prices, Brands, Pickup Banner, Real Admin Reviews */}
      <HomeRedesignClient />

      {/* 11. Doorstep Process Videos (Homepage-only light layout) */}
      <HomeVideosSection />

      {/* 12. Environment Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-emerald-50 border border-emerald-200/70 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 leading-snug">
              Turn your old tech into instant cash and protect the environment
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
              Selling your old phone or laptop gives it a second life and reduces e-waste across the UAE.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/services"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition"
              >
                Sell Device Today
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-white hover:bg-slate-100 text-slate-900 border border-slate-200 text-xs sm:text-sm font-semibold transition"
              >
                Learn Our Process
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="bg-white border border-emerald-100 rounded-2xl p-4 text-center">
              <div className="text-base sm:text-lg font-bold text-slate-950">100%</div>
              <div className="text-xs text-slate-500">Data wiped</div>
            </div>
            <div className="bg-white border border-emerald-100 rounded-2xl p-4 text-center">
              <div className="text-base sm:text-lg font-bold text-slate-950">3 hours</div>
              <div className="text-xs text-slate-500">Doorstep pickup</div>
            </div>
            <div className="bg-white border border-emerald-100 rounded-2xl p-4 text-center">
              <div className="text-base sm:text-lg font-bold text-slate-950">4.9/5</div>
              <div className="text-xs text-slate-500">Google reviews</div>
            </div>
            <div className="bg-white border border-emerald-100 rounded-2xl p-4 text-center">
              <div className="text-base sm:text-lg font-bold text-slate-950">0 AED</div>
              <div className="text-xs text-slate-500">Hidden fees</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

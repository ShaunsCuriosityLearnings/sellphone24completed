import type { Metadata } from "next";
import Link from "next/link";
import { Recycle, ShieldCheck, Award, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { ProductType, TestimonialType } from "@/types";
import AboutClient from "@/components/AboutClient";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about SellPhoneCash, the UAE's trusted circular economy electronics buyback platform in Dubai.",
  alternates: {
    canonical: "https://www.sellphonecash.com/about",
  },
  openGraph: {
    title: "About Us | SellPhoneCash",
    description:
      "Learn about SellPhoneCash, the UAE's trusted circular economy electronics buyback platform in Dubai.",
    url: "https://www.sellphonecash.com/about",
    siteName: "SellPhoneCash",
    type: "website",
  },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

function pickHeroSmartphones(products: ProductType[]): ProductType[] {
  const phonesOnly = (products || []).filter((p) => {
    const cat = (p?.category || "").toLowerCase();
    const name = (p?.name || "").toLowerCase();
    const isPhoneCat =
      cat === "smartphones" || cat === "mobile" || cat === "phones" || cat === "";
    const isOther =
      cat.includes("laptop") ||
      cat.includes("tablet") ||
      cat.includes("watch") ||
      cat.includes("game") ||
      cat.includes("tv") ||
      name.includes("macbook") ||
      name.includes("ipad") ||
      name.includes("watch") ||
      name.includes("playstation");
    return isPhoneCat && !isOther && Boolean(p?.images?.frontView);
  });

  const popularPhones = phonesOnly.filter((p) => p.isPopular);
  const pool = popularPhones.length >= 3 ? popularPhones : phonesOnly;
  return pool.slice(0, 3);
}

const AboutPage = async () => {
  const [phoneCandidates, featuredTestimonials] = await Promise.all([
    api.getProducts({ category: "smartphones" }).catch(() => []),
    api.getTestimonials({ featured: true }).catch(() => []),
  ]);

  const heroPhones = pickHeroSmartphones(phoneCandidates);
  const orderedHeroPhones =
    heroPhones.length === 3 ? [heroPhones[1], heroPhones[0], heroPhones[2]] : heroPhones;

  const reviews: TestimonialType[] = Array.isArray(featuredTestimonials)
    ? featuredTestimonials.slice(0, 4)
    : [];

  return (
    <div className="w-full bg-white text-[#0f172a]">
      {/* 1. HERO (Dark Green) */}
      <section className="w-full bg-[#052e22] text-white pt-10 sm:pt-14 pb-20 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-4 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#6ee7b7]">
              <span className="w-4 h-px bg-[#6ee7b7]" />
              <span>About SellPhoneCash</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.08] text-white">
              Pioneering Sustainable{" "}
              <span className="text-[#6ee7b7]">Tech Buybacks in the UAE</span>
            </h1>

            <p className="text-xs sm:text-sm md:text-base text-white/80 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              We simplify device resale to help UAE residents clear out drawers, unlock value, and save our environment.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <Link
                href="/services"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#6ee7b7] hover:bg-emerald-300 text-[#052e22] text-xs font-bold transition"
              >
                Calculate My Price
              </Link>
              <Link
                href="/services"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-full border border-white/25 hover:bg-white/10 text-white text-xs font-semibold transition"
              >
                <span>Explore Supported Devices</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* 3 Tilted Smartphone Cards (hidden if empty) */}
          {orderedHeroPhones.length > 0 && (
            <div className="lg:col-span-6 flex items-end justify-center gap-2.5 sm:gap-3 pt-2">
              {orderedHeroPhones.map((phone, idx) => {
                const isMiddle = orderedHeroPhones.length === 3 && idx === 1;
                const tiltClass =
                  orderedHeroPhones.length === 3
                    ? idx === 0
                      ? "-rotate-6 translate-y-1"
                      : idx === 1
                      ? "-translate-y-3 z-10 shadow-2xl"
                      : "rotate-6 translate-y-1"
                    : "";
                const pId = phone.id || (phone as unknown as { _id?: string })._id;
                return (
                  <Link
                    key={pId}
                    href={`/products/${pId}`}
                    className={`bg-white rounded-2xl p-2.5 sm:p-3.5 shadow-xl border border-white/40 flex items-center justify-center transition-transform duration-200 hover:scale-[1.03] ${
                      isMiddle
                        ? "w-28 h-36 sm:w-40 sm:h-48 lg:w-44 lg:h-52"
                        : "w-24 h-32 sm:w-36 sm:h-44 lg:w-40 lg:h-48"
                    } ${tiltClass}`}
                  >
                    <img
                      src={phone.images.frontView}
                      alt={phone.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 2. OVERLAPPING WHITE SERVICE BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-12 relative z-20">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-lg grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          <div className="p-5 sm:p-6">
            <div className="text-sm sm:text-base font-bold text-[#0f172a]">All 7 Emirates</div>
            <div className="text-xs text-slate-500 mt-0.5">Service Coverage</div>
          </div>
          <div className="p-5 sm:p-6">
            <div className="text-sm sm:text-base font-bold text-[#0f172a]">Within 3 Hours</div>
            <div className="text-xs text-slate-500 mt-0.5">Average Pickup Time</div>
          </div>
          <div className="p-5 sm:p-6">
            <div className="text-sm sm:text-base font-bold text-[#0f172a]">Instant Cash / Bank</div>
            <div className="text-xs text-slate-500 mt-0.5">Payment Method</div>
          </div>
        </div>
      </section>

      {/* 3. CORE VALUES (1 Large Dark Card + 2 Smaller Cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Large Dark Card: 01 Circular Economy */}
          <div className="lg:col-span-6 bg-[#052e22] text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between min-h-[260px] lg:min-h-[340px] relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-xl bg-white/10 text-[#6ee7b7] flex items-center justify-center">
                <Recycle size={22} />
              </div>
              <span className="text-xl sm:text-2xl font-bold text-white/25 tabular-nums">01</span>
            </div>

            <div className="space-y-2.5 pt-8">
              <h2 className="text-xl sm:text-2xl font-bold text-white">Circular Economy</h2>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-md">
                We are dedicated to extending the lifespan of mobile devices. Every phone we purchase is either responsibly refurbished or cleanly harvested for materials.
              </p>
            </div>
          </div>

          {/* Right Column: 02 & 03 */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="flex-1 bg-emerald-50/60 border border-emerald-200/70 rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-xl bg-white border border-emerald-200/70 text-[#047857] flex items-center justify-center">
                  <ShieldCheck size={20} />
                </div>
                <span className="text-lg font-bold text-slate-300 tabular-nums">02</span>
              </div>
              <div className="space-y-1.5">
                <h2 className="text-base sm:text-lg font-bold text-[#0f172a]">Secured Data Wipe</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Data security is our top priority. We implement military-grade sanitization procedures to guarantee all user records are erased from all purchased tech.
                </p>
              </div>
            </div>

            <div className="flex-1 bg-emerald-50/60 border border-emerald-200/70 rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-xl bg-white border border-emerald-200/70 text-[#047857] flex items-center justify-center">
                  <Award size={20} />
                </div>
                <span className="text-lg font-bold text-slate-300 tabular-nums">03</span>
              </div>
              <div className="space-y-1.5">
                <h2 className="text-base sm:text-lg font-bold text-[#0f172a]">Transparent Valuation</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  No hidden deductions or bait-and-switch pricing. Our real-time calculator is backed by secondary market analytics to give you competitive payouts.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ENVIRONMENTAL FOOTPRINT GOAL (100,000 first on mobile) */}
      <section className="w-full bg-emerald-50/70 border-y border-emerald-100 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4 order-2 lg:order-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
              Our Planet
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a] tracking-tight">
              Our Environmental Footprint Goal
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
              Every year, millions of electronic units find their way to landfill grounds globally, leaking nickel, lithium, and lead into ecological networks. Our goal is to make recycling so seamless that it becomes the default choice in Dubai, Abu Dhabi, and the rest of the UAE. Through local collections, we hope to redirect 100,000 devices away from dump yards by 2028.
            </p>
            <div className="border-l-2 border-[#047857] pl-3.5 py-0.5 space-y-0.5">
              <div className="text-xs font-bold text-[#0f172a]">Save UAE Deserts</div>
              <div className="text-xs text-slate-600">
                Join our clean recycling program today.
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 text-center lg:text-right order-1 lg:order-2">
            <div className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-[#047857] tracking-tight tabular-nums leading-none">
              100,000
            </div>
            <div className="text-xs sm:text-sm font-semibold text-[#0f172a] mt-2">
              devices away from dump yards by 2028
            </div>
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS IN 3 QUICK STEPS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a] text-center">
          How It Works in 3 Quick Steps
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          <div className="hidden md:block absolute top-5 left-[18%] right-[18%] h-px bg-slate-200" />
          {[
            { num: "1", title: "Instant Valuation Quote" },
            { num: "2", title: "Free Doorstep Pickup" },
            { num: "3", title: "Cash on the Spot" },
          ].map((step) => (
            <div
              key={step.num}
              className="relative z-10 flex md:flex-col items-center md:text-center gap-3.5 md:gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-[#052e22] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {step.num}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-[#0f172a]">
                {step.title}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. VIDEO SECTION (Dark Green, Homepage/Contact shared component untouched) */}
      <AboutClient />

      {/* 7. REVIEWS (2x2 Grid, no slider, text ratings only, hidden if empty) */}
      {reviews.length > 0 && (
        <section id="testimonials" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
                Verified Seller Reviews
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a] leading-tight">
                What UAE Sellers Say About Us
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Real feedback from verified device trade-ins across Dubai and UAE
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((t, idx) => (
                <div
                  key={t.id || t._id || idx}
                  className="bg-slate-50/70 border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="text-xs text-slate-500">
                      <span className="text-base font-bold text-[#0f172a]">
                        {(t.rating || 5).toFixed(1)}
                      </span>{" "}
                      / 5.0 Google Review
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      &quot;{t.quote}&quot;
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/60">
                    <div>
                      <div className="text-xs font-bold text-[#0f172a]">{t.name}</div>
                      <div className="text-[11px] text-slate-500">{t.location || "Dubai, UAE"}</div>
                    </div>
                    <span className="text-[10px] font-semibold text-[#047857] bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                      Verified Seller
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. FINAL GREEN CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="rounded-3xl bg-[#047857] text-white p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="space-y-1.5 text-center md:text-left">
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Ready to sell your used device?
            </h2>
            <p className="text-xs sm:text-sm text-white/85 max-w-lg">
              Get a quote and schedule a free pickup from your home. We pay cash instantly.
            </p>
          </div>
          <Link
            href="/services"
            className="w-full md:w-auto inline-flex items-center justify-center px-6 py-3 rounded-full bg-white hover:bg-slate-100 text-[#052e22] text-xs font-bold transition whitespace-nowrap shrink-0"
          >
            Explore Supported Devices
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;

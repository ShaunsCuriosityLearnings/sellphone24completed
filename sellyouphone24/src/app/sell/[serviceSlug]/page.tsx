import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import {
  SERVICE_PAGES,
  SERVICE_SLUGS,
  LOCATION_PAGES,
  MODEL_PAGES,
  resolveServicePage,
} from "@/lib/seoData";
import { api } from "@/lib/api";
import { ProductType } from "@/types";
import ProductCard from "@/components/ProductCard";
import QuickEvaluationWidget from "@/components/QuickEvaluationWidget";
import SeoBreadcrumb from "@/components/SeoBreadcrumb";
import SeoCtaBanner from "@/components/SeoCtaBanner";
import SeoFaqSection from "@/components/SeoFaqSection";
import SeoInternalLinks from "@/components/SeoInternalLinks";
import TrustStatsBar from "@/components/TrustStatsBar";
import WhyPeopleChooseSection from "@/components/WhyPeopleChooseSection";
import {
  ShieldCheck,
  Truck,
  ArrowRight,
  TrendingUp,
  Banknote,
  Smartphone,
  Laptop,
  Tablet,
  Watch,
  Star,
  Zap,
  Check,
  Award,
  Sparkles,
} from "lucide-react";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ serviceSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { serviceSlug } = await params;
  const page = resolveServicePage(serviceSlug);

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.sellphonecash.com";
  const canonicalUrl = `${baseUrl}/sell/${page.slug}`;

  return {
    title: page.title,
    description: page.metaDescription,
    keywords: page.targetKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: page.title,
      description: page.metaDescription,
      url: canonicalUrl,
      siteName: "SellPhoneCash",
      type: "website",
      locale: "en_AE",
    },
  };
}

export default async function ServicePage({ params }: Props) {
  const { serviceSlug } = await params;
  const page = resolveServicePage(serviceSlug);

  const isIphone = serviceSlug.toLowerCase().includes("iphone");
  const isSamsung = serviceSlug.toLowerCase().includes("samsung");

  // Check for admin override configuration from MongoDB
  let pageOverride = null;
  try {
    pageOverride = (await api.getSeoPageBySlug(serviceSlug)) || (await api.getSeoPageBySlug(page.slug));
  } catch (err) {
    console.warn("Could not load SEO page override:", err);
  }

  // Fetch live products from database (respecting curated admin products if present)
  let liveProducts: ProductType[] = [];
  try {
    if (pageOverride?.featuredProducts && pageOverride.featuredProducts.length > 0) {
      liveProducts = pageOverride.featuredProducts;
    } else {
      const allProducts = await api.getProducts();
      if (isIphone) {
        liveProducts = allProducts.filter((p) => (p.brand || "").toLowerCase().includes("apple"));
      } else if (isSamsung) {
        liveProducts = allProducts.filter((p) => (p.brand || "").toLowerCase().includes("samsung"));
      } else {
        liveProducts = allProducts.filter((p) => p.isLivePrice || p.isPopular || p.category === "smartphones");
      }

      if (liveProducts.length === 0) {
        liveProducts = allProducts.slice(0, 8);
      } else {
        liveProducts = liveProducts.slice(0, 8);
      }
    }
  } catch (err) {
    console.warn("Could not load live products for SEO service page:", err);
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.sellphonecash.com";

  // Schema.org Service JSON-LD
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": page.h1,
    "description": page.metaDescription,
    "provider": {
      "@type": "LocalBusiness",
      "name": "SellPhoneCash",
      "url": baseUrl,
      "telephone": "+971555549817",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Dubai",
        "addressRegion": "Dubai",
        "addressCountry": "AE",
      },
      "priceRange": "AED 100 - AED 8,000",
    },
    "areaServed": {
      "@type": "AdministrativeArea",
      "name": "Dubai, United Arab Emirates",
    },
    "offers": {
      "@type": "Offer",
      "priceCurrency": "AED",
      "price": "0",
      "description": "Free doorstep inspection and pickup across Dubai",
    },
  };

  const customerReviews = [
    {
      name: "Tariq A.",
      location: "Dubai Marina",
      rating: 5,
      quote: "Sold my iPhone 15 Pro Max within 2 hours. Courier came right to my building lobby, inspected it in 2 minutes, and handed me physical cash.",
      device: "iPhone 15 Pro Max",
    },
    {
      name: "Mariam S.",
      location: "Downtown Dubai",
      rating: 5,
      quote: "Much better than dealing with lowballers on Dubizzle. The price quoted online was the exact amount I was paid at my doorstep.",
      device: "Galaxy S24 Ultra",
    },
    {
      name: "Vikram N.",
      location: "JLT Cluster O",
      rating: 5,
      quote: "Super convenient office desk pickup during my lunch break. Fast, safe, and 100% verified data wipe performed in front of me.",
      device: "MacBook Pro M2",
    },
  ];

  // 6 Categories matching the reference design
  const acceptedCategories = [
    {
      name: "iPhone",
      subtitle: "iPhone 11 – 16 Series",
      link: "/sell/sell-iphone-in-dubai",
      image: "/products/iphone-pro-max.jpg",
    },
    {
      name: "Samsung Galaxy",
      subtitle: "S Series, Z Fold, Z Flip",
      link: "/sell/sell-samsung-in-dubai",
      image: "/products/samsung (1).jpg",
    },
    {
      name: "Google Pixel",
      subtitle: "All Models",
      link: "/sell/google-pixel",
      image: "/images/google-pixel.jpg",
    },
    {
      name: "MacBook",
      subtitle: "Air, Pro, M1 – M4",
      link: "/sell/model/macbook-pro",
      image: "/products/macbook-pro.webp",
    },
    {
      name: "iPad",
      subtitle: "All Generations",
      link: "/sell/model/ipad-pro",
      image: "/products/ipad-air-m2.webp",
    },
    {
      name: "Other Devices",
      subtitle: "Smartwatches, AirPods & More",
      link: "/sell/model/apple-watch-ultra",
      image: "/products/apple-watch-ultra.webp",
    },
  ];

  return (
    <div className="w-full bg-white text-[#0f172a]">
      {/* Service Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />

      {/* Top Breadcrumb + Dark Green Hero */}
      <section className="w-full bg-[#052e22] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-1">
          <div className="[&_nav]:text-white/75 [&_a]:text-white/80 [&_a:hover]:text-[#6ee7b7] [&_span]:text-white">
            <SeoBreadcrumb
              variant="location"
              items={[
                { name: "Sell Hub", url: "/sell" },
                {
                  name: page.h1.replace(" in Dubai", "").replace(" for Instant Cash", ""),
                  url: `/sell/${page.slug}`,
                },
              ]}
            />
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 sm:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#6ee7b7]">
              <span className="w-4 h-px bg-[#6ee7b7]" />
              <span>Turn Your Phone Into Cash · Live Dubai Market Rates</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.08]">
              {pageOverride?.customH1 ||
                (isIphone ? (
                  <>
                    Your iPhone Is Worth{" "}
                    <span className="text-[#6ee7b7]">More Than You Think.</span>
                  </>
                ) : isSamsung ? (
                  <>
                    Your Samsung Is Worth{" "}
                    <span className="text-[#6ee7b7]">More Than You Think.</span>
                  </>
                ) : (
                  <>
                    Your Phone Is Worth{" "}
                    <span className="text-[#6ee7b7]">More Than You Think.</span>
                  </>
                ))}
            </h1>

            <p className="text-xs sm:text-sm md:text-base text-white/80 leading-relaxed max-w-xl">
              {pageOverride?.customSubtitle || (
                <>
                  Get a live market quote for your{" "}
                  <strong className="text-white font-semibold">
                    {isIphone
                      ? "iPhone"
                      : isSamsung
                      ? "Samsung Galaxy"
                      : "iPhone, Samsung Galaxy"}
                  </strong>{" "}
                  or other devices and receive cash quickly with free doorstep pickup anywhere in Dubai.
                </>
              )}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <a
                href="#quick-eval"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#6ee7b7] hover:bg-emerald-300 text-[#052e22] font-bold text-xs sm:text-sm transition"
              >
                <span>Get My Cash Quote</span>
                <ArrowRight size={15} />
              </a>

              <a
                href={`https://wa.me/971555549817?text=${encodeURIComponent(
                  `Hi SellPhoneCash! I want to sell my device under "${page.h1}". Please provide an instant valuation.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-white/25 hover:bg-white/10 text-white font-semibold text-xs sm:text-sm transition"
              >
                <span>WhatsApp Us</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] font-medium text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <Check size={13} className="text-[#6ee7b7]" />
                <span>Free doorstep pickup</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={13} className="text-[#6ee7b7]" />
                <span>Same-day payment</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={13} className="text-[#6ee7b7]" />
                <span>Secure data wipe</span>
              </span>
            </div>
          </div>

          {/* Right Photo + Live Quote Card */}
          <div className="lg:col-span-6 relative">
            <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-white/20 bg-slate-900 shadow-2xl">
              <img
                src={pageOverride?.customHeroImage || "/images/dubai-hero-phones.jpg"}
                alt={page.h1}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="absolute -top-3 right-3 sm:right-6 bg-white text-[#0f172a] border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-xl">
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                Live quote · AED
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#0f172a] mt-0.5">
                {pageOverride?.customQuoteBadge ||
                  (isSamsung ? "Samsung Galaxy S24 Ultra" : "iPhone 16 Pro Max")}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-base sm:text-xl font-extrabold text-[#047857] tabular-nums">
                  {pageOverride?.customQuotePrice
                    ? `AED ${pageOverride.customQuotePrice.toLocaleString()}`
                    : isSamsung
                    ? "AED 2,850"
                    : "AED 3,650"}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#047857] bg-emerald-50 px-2 py-0.5 rounded-full">
                  <TrendingUp size={10} />
                  <span>Market High</span>
                </span>
              </div>
            </div>

            <div className="mt-3 inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-3 py-1 rounded-full text-[11px] font-medium text-[#6ee7b7]">
              <span>Same day cash in Dubai</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12 sm:space-y-14">
        {/* 2. 3 SIMPLE STEPS (Mobile CSS Scroll-Snap with peek) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
              How It Works
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
              Sell Your Device in{" "}
              <span className="text-[#047857]">3 Simple Steps.</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              A fast, secure and convenient way to get cash for your used devices in Dubai.
            </p>
          </div>

          <div className="lg:col-span-8 flex overflow-x-auto pb-2 snap-x snap-mandatory gap-3 sm:grid sm:grid-cols-3 sm:gap-4 no-scrollbar">
            <div className="w-[74%] min-w-[220px] sm:w-auto sm:min-w-0 shrink-0 snap-start p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-slate-300 tabular-nums">01</span>
                <Smartphone size={18} className="text-[#047857]" />
              </div>
              <div>
                <h3 className="font-bold text-[#0f172a] text-sm">Choose your device</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Select your brand, model and condition to get a live quote.
                </p>
              </div>
            </div>

            <div className="w-[74%] min-w-[220px] sm:w-auto sm:min-w-0 shrink-0 snap-start p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-slate-300 tabular-nums">02</span>
                <Banknote size={18} className="text-[#047857]" />
              </div>
              <div>
                <h3 className="font-bold text-[#0f172a] text-sm">Get your quote</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Receive an instant, no-obligation market-based price.
                </p>
              </div>
            </div>

            <div className="w-[74%] min-w-[220px] sm:w-auto sm:min-w-0 shrink-0 snap-start p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-slate-300 tabular-nums">03</span>
                <div className="relative w-14 h-8 rounded-md overflow-hidden border border-slate-200 bg-white">
                  <Image
                    src="/images/doorstep-van-pickup.jpg"
                    alt="Doorstep collection van"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
              <div>
                <h3 className="font-bold text-[#0f172a] text-sm">We collect &amp; pay</h3>
                <p className="text-xs text-slate-500 mt-1">
                  We pick up from your location in Dubai and pay on the spot.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. DEVICES WE BUY (Mobile CSS Scroll-Snap with peek) */}
        <section className="space-y-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
              What Can You Sell?
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
              We Buy a Wide Range of Devices.
            </h2>
          </div>

          <div className="flex overflow-x-auto pb-2 snap-x snap-mandatory gap-3 sm:grid sm:grid-cols-3 lg:grid-cols-6 sm:gap-4 no-scrollbar">
            {acceptedCategories.map((cat, idx) => (
              <Link
                key={idx}
                href={cat.link}
                className="w-[44%] min-w-[145px] sm:w-auto sm:min-w-0 shrink-0 snap-start group bg-white border border-slate-200 hover:border-[#047857] rounded-2xl p-3 sm:p-4 text-center flex flex-col items-center justify-between gap-2.5 transition"
              >
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    className="object-contain p-1"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-[#0f172a] text-xs sm:text-sm group-hover:text-[#047857] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-[10px] sm:text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                    {cat.subtitle}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. WHY CHOOSE US + TRUST STRIP */}
        <div className="space-y-6">
          <WhyPeopleChooseSection variant="service" />
          <TrustStatsBar variant="service" />
        </div>

        {/* 5. LIVE BUYING PRICES (4-col desktop, mobile CSS Scroll-Snap with peek) */}
        {liveProducts && liveProducts.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
                  Live Rates
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
                  Today&apos;s Live Buying Prices
                </h2>
              </div>
              <Link
                href={page.catalogLink}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857] hover:underline shrink-0"
              >
                <span>Explore All</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="flex overflow-x-auto pb-2 snap-x snap-mandatory gap-3 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-4 no-scrollbar">
              {liveProducts.map((product) => {
                const pId = product.id || product._id;
                const storageStr = (product.storages || [])
                  .slice(0, 2)
                  .map((s) => s.size)
                  .join(" · ");
                return (
                  <article
                    key={pId}
                    className="w-[46%] min-w-[165px] sm:w-auto sm:min-w-0 shrink-0 snap-start bg-white border border-slate-200 hover:border-[#047857] rounded-2xl overflow-hidden flex flex-col justify-between transition"
                  >
                    <Link
                      href={`/products/${pId}`}
                      className="relative w-full h-36 sm:h-44 bg-white border-b border-slate-100 p-3 flex items-center justify-center"
                    >
                      <Image
                        src={product.images.frontView}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 46vw, 25vw"
                        className="object-contain p-3"
                      />
                    </Link>
                    <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
                      <div>
                        <div className="text-[10px] font-semibold uppercase text-slate-400">
                          {product.brand}
                        </div>
                        <Link href={`/products/${pId}`} className="block">
                          <h3 className="text-xs sm:text-sm font-bold text-[#0f172a] line-clamp-2 mt-0.5 hover:text-[#047857] transition-colors">
                            {product.name}
                          </h3>
                        </Link>
                        {storageStr && (
                          <div className="text-[10px] text-slate-500 truncate mt-0.5">
                            {storageStr}
                          </div>
                        )}
                      </div>
                      <div className="flex items-end justify-between gap-2 pt-1">
                        <div>
                          <div className="text-[10px] text-slate-500">Get up to</div>
                          <div className="text-xs sm:text-sm font-bold text-[#047857] tabular-nums">
                            AED {product.basePrice.toLocaleString()}
                          </div>
                        </div>
                        <Link
                          href={`/products/${pId}`}
                          className="inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-[#047857] hover:bg-[#065f46] text-white text-xs font-semibold transition shrink-0"
                        >
                          Sell
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* 6. VALUE CALCULATOR */}
        <section id="quick-eval" className="scroll-mt-20">
          <QuickEvaluationWidget variant="service" />
        </section>

        {/* 7. ACCEPTED DEVICE CONDITIONS (Dynamic 3, 4, or N items; Mobile CSS Scroll-Snap) */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
                Accepted Device Conditions
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                We purchase all conditions — from brand new sealed boxes to cracked screens.
              </p>
            </div>
            <div className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/70 text-[#047857] font-semibold text-xs shrink-0">
              Typical Payout: {page.priceRangeEstimate}
            </div>
          </div>

          <div className="flex overflow-x-auto pb-2 snap-x snap-mandatory gap-3 sm:grid sm:grid-flow-col sm:auto-cols-fr sm:gap-4 no-scrollbar">
            {page.acceptedConditions.map((cond, idx) => (
              <div
                key={idx}
                className="w-[74%] min-w-[210px] sm:w-auto sm:min-w-0 shrink-0 snap-start bg-slate-50/70 border border-slate-200 rounded-2xl p-4 space-y-2 flex flex-col justify-between"
              >
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/60 text-[#047857] text-[10px] font-semibold uppercase tracking-wide w-fit">
                  {cond.badge}
                </span>
                <div>
                  <h3 className="font-bold text-[#0f172a] text-sm">{cond.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mt-1">{cond.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 8. COMPARISON TABLE (Real HTML Table) */}
        <section className="space-y-4">
          <div className="text-center max-w-2xl mx-auto space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
              Clear Advantage
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
              Why Sell to SellPhoneCash vs Alternatives
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Compare our direct doorstep cash service against classifieds and store vouchers.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs border-collapse min-w-[520px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="p-3.5 font-semibold text-slate-700">Feature</th>
                  <th className="p-3.5 font-bold text-white bg-[#052e22]">SellPhoneCash</th>
                  <th className="p-3.5 font-semibold text-slate-500">Classifieds (Dubizzle)</th>
                  <th className="p-3.5 font-semibold text-slate-500">Retail / Mall</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                <tr>
                  <td className="p-3.5 font-semibold text-[#0f172a]">Payment Method</td>
                  <td className="p-3.5 font-semibold text-[#047857] bg-emerald-50/40">Instant Cash / Wire</td>
                  <td className="p-3.5">Unsafe promises</td>
                  <td className="p-3.5">Store Vouchers</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#0f172a]">Pickup Convenience</td>
                  <td className="p-3.5 font-semibold text-[#047857] bg-emerald-50/40">Free 3-Hr Doorstep</td>
                  <td className="p-3.5">Meet strangers</td>
                  <td className="p-3.5">Visit store in person</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#0f172a]">Price Guarantee</td>
                  <td className="p-3.5 font-semibold text-[#047857] bg-emerald-50/40">7-Day Locked Quote</td>
                  <td className="p-3.5">Constant haggling</td>
                  <td className="p-3.5">20-30% below market</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#0f172a]">Data Sanitization</td>
                  <td className="p-3.5 font-semibold text-[#047857] bg-emerald-50/40">100% Certified DoD</td>
                  <td className="p-3.5">No guarantee</td>
                  <td className="p-3.5">Basic factory reset</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 9. CUSTOMER REVIEWS (Mobile CSS Scroll-Snap with peek) */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
              Rated 4.9/5 Across Dubai
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Verified feedback from customers who sold devices this week.
            </p>
          </div>

          <div className="flex overflow-x-auto pb-2 snap-x snap-mandatory gap-3 sm:grid sm:grid-cols-3 sm:gap-4 no-scrollbar">
            {customerReviews.map((rev, idx) => (
              <div
                key={idx}
                className="w-[82%] min-w-[260px] sm:w-auto sm:min-w-0 shrink-0 snap-start bg-slate-50/70 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <span className="inline-block text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/70 text-[#047857]">
                    {rev.device}
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>
                <div className="border-t border-slate-200/60 pt-3">
                  <div className="font-bold text-[#0f172a] text-xs">{rev.name}</div>
                  <div className="text-[11px] text-slate-500">{rev.location}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 10. TOP MODELS WE BUY (Mobile CSS Scroll-Snap with peek) */}
        {page.popularModels && page.popularModels.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
                  Explore Top Models We Buy
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Individual valuation guides for each edition
                </p>
              </div>
              <Link
                href={page.catalogLink}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857] hover:underline shrink-0"
              >
                <span>View All</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="flex overflow-x-auto pb-2 snap-x snap-mandatory gap-3 sm:grid sm:grid-cols-3 lg:grid-cols-5 sm:gap-3.5 no-scrollbar">
              {page.popularModels.map((item) => (
                <Link
                  key={item.slug}
                  href={`/sell/model/${item.slug}`}
                  className="w-[58%] min-w-[180px] sm:w-auto sm:min-w-0 shrink-0 snap-start group bg-white border border-slate-200 hover:border-[#047857] rounded-2xl p-3.5 flex items-center gap-3 transition"
                >
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#047857] flex items-center justify-center shrink-0">
                    <Smartphone size={16} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-[#0f172a] text-xs sm:text-sm truncate group-hover:text-[#047857] transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-[11px] font-semibold text-[#047857]">
                      From {item.startingPrice}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 11. EVERYTHING YOU NEED TO KNOW (Mobile CSS Scroll-Snap with peek) */}
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            Everything You Need to Know: {page.h1}
          </h2>
          <div className="flex overflow-x-auto pb-2 snap-x snap-mandatory gap-3 md:grid md:grid-cols-3 md:gap-6 no-scrollbar">
            {page.introText.map((p, i) => (
              <p
                key={i}
                className="w-[82%] min-w-[260px] md:w-auto md:min-w-0 shrink-0 snap-start border-l-2 border-[#047857] pl-4 py-1 text-xs sm:text-sm text-slate-600 leading-relaxed"
              >
                {p}
              </p>
            ))}
          </div>
        </section>

        {/* 12. FAQ */}
        <SeoFaqSection
          variant="service"
          faqs={page.faqs}
          title={`Frequently Asked Questions: ${page.h1}`}
        />

        {/* 13. FINAL BANNER */}
        <SeoCtaBanner
          variant="service"
          heading={`Ready to Sell Under "${page.h1}"?`}
          subheading="Lock in your guaranteed online cash quote, schedule free 3-hour doorstep collection, and get paid instantly across Dubai."
          quoteLink={page.catalogLink}
          deviceName={page.h1.replace("Sell ", "").replace(" in Dubai", "")}
        />

        {/* 14. NETWORK LINKS (Closed on mobile until tapped, all links in HTML) */}
        <SeoInternalLinks
          variant="service"
          currentSlug={page.slug}
          selectedLocations={page.relatedLocations}
          selectedServices={page.relatedServices}
        />
      </div>
    </div>
  );
}

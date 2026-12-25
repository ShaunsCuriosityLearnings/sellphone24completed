import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import {
  SERVICE_PAGES,
  LOCATION_PAGES,
} from "@/lib/seoData";
import { api } from "@/lib/api";
import { ProductType } from "@/types";
import { products as mockProducts } from "@/data/mockData";
import QuickEvaluationWidget from "@/components/QuickEvaluationWidget";
import SeoBreadcrumb from "@/components/SeoBreadcrumb";
import SeoCtaBanner from "@/components/SeoCtaBanner";
import SeoFaqSection from "@/components/SeoFaqSection";
import TrustStatsBar from "@/components/TrustStatsBar";
import WhyPeopleChooseSection from "@/components/WhyPeopleChooseSection";
import {
  Smartphone,
  MapPin,
  Wrench,
  ArrowRight,
  Zap,
  TrendingUp,
  Check,
  MessageCircle,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sell Your Phone & Electronics in Dubai | Best Cash Value",
  description:
    "Dubai's #1 device buyback service. Sell your used iPhone, Samsung, MacBook, iPad, or smartwatch for instant cash. Free 3-hour doorstep pickup across all Dubai areas.",
  alternates: {
    canonical: "https://www.sellphonecash.com/sell",
  },
  openGraph: {
    title: "Sell Your Phone & Electronics in Dubai | SellPhoneCash",
    description: "Get instant cash for used and broken phones in Dubai. Free 3-hour doorstep pickup across UAE.",
    url: "https://www.sellphonecash.com/sell",
    siteName: "SellPhoneCash",
    type: "website",
  },
};

export default async function SellHubPage() {
  const services = Object.values(SERVICE_PAGES);
  const locations = Object.values(LOCATION_PAGES);

  let allProducts: ProductType[] = mockProducts;
  let hubOverride = null;
  try {
    const [prods, override] = await Promise.all([
      api.getProducts(),
      api.getSeoPageBySlug("sell"),
    ]);
    if (prods && prods.length > 0) {
      allProducts = prods;
    }
    hubOverride = override;
  } catch (err) {
    console.warn("Could not load products or override for sell hub page:", err);
  }

  const appleProducts = allProducts
    .filter((p) => (p.brand || "").toLowerCase().includes("apple"))
    .slice(0, 6);

  const samsungProducts = allProducts
    .filter((p) => (p.brand || "").toLowerCase().includes("samsung"))
    .slice(0, 6);

  const laptopAndGamingProducts = allProducts
    .filter((p) => {
      const cat = (p.category || "").toLowerCase();
      const b = (p.brand || "").toLowerCase();
      return cat.includes("laptop") || cat.includes("game") || b.includes("dell") || b.includes("sony") || b.includes("msi");
    })
    .slice(0, 6);

  const hubFaqs = [
    {
      question: "How does selling my device to SellPhoneCash work?",
      answer: "You select your device model and condition on our website to receive an instant locked quote. Once accepted, our licensed field courier visits your doorstep anywhere in Dubai within 3 hours, tests the phone in 2 minutes, and hands you cash on the spot.",
    },
    {
      question: "Where in Dubai do you provide free doorstep collection?",
      answer: "We cover 100% of Dubai, including Dubai Marina, JLT, Downtown Dubai, Business Bay, Deira, Bur Dubai, Jumeirah, Al Barsha, and Dubai Silicon Oasis, with zero pickup or cancellation fees.",
    },
    {
      question: "Do you buy broken, cracked, or older generation phones?",
      answer: "Yes! We purchase brand new sealed devices, gently used phones, devices with cracked screens or damaged back glass, and older phone models for fair salvage value.",
    },
    {
      question: "How quickly do I get paid?",
      answer: "Payment is delivered immediately during the doorstep inspection. You can choose between genuine UAE Dirhams in cash or an instant wire transfer to your UAE bank account.",
    },
    {
      question: "Will my photos and personal data be wiped securely?",
      answer: "Yes. Our couriers guide you through signing out of iCloud or Google accounts on the spot, and our facility performs certified Department of Defense (DoD) electronic data overwrites.",
    },
  ];

  const renderHubProductSection = (
    id: string,
    badgeText: string,
    heading: string,
    subtitle: string,
    viewAllHref: string,
    viewAllText: string,
    items: ProductType[]
  ) => {
    if (!items || items.length === 0) return null;
    return (
      <section id={id} className="space-y-4 scroll-mt-24">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-200 pb-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
              {badgeText}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a] mt-0.5">
              {heading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>
          </div>

          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857] hover:underline shrink-0"
          >
            <span>{viewAllText}</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* Mobile: single row swipe sideways with peek; Desktop: 3 per row horizontal cards */}
        <div className="flex overflow-x-auto pb-2 snap-x snap-mandatory gap-3 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-4 no-scrollbar">
          {items.map((product) => {
            const pId = product.id || product._id;
            return (
              <article
                key={pId}
                className="w-[46%] min-w-[175px] sm:w-auto sm:min-w-0 shrink-0 snap-start bg-white border border-slate-200 hover:border-[#047857] rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 transition"
              >
                <Link
                  href={`/products/${pId}`}
                  className="relative w-full h-32 sm:w-28 sm:h-28 rounded-xl bg-white border border-slate-100 p-2 flex items-center justify-center shrink-0"
                >
                  <span className="absolute top-1.5 left-1.5 z-10 inline-flex items-center gap-0.5 bg-emerald-50 text-[#047857] text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                    <Zap size={9} />
                    <span>Top Value</span>
                  </span>
                  <Image
                    src={product.images.frontView}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 46vw, 120px"
                    className="object-contain p-2"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {product.brand}
                    </div>
                    <Link href={`/products/${pId}`} className="block">
                      <h3 className="font-bold text-xs sm:text-sm text-[#0f172a] hover:text-[#047857] transition-colors leading-snug">
                        {product.name}
                      </h3>
                    </Link>
                    {product.storages && product.storages.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {product.storages.slice(0, 2).map((st) => (
                          <span
                            key={st.size}
                            className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[9px] font-semibold"
                          >
                            {st.size}
                          </span>
                        ))}
                        {product.storages.length > 2 && (
                          <span className="text-[9px] font-medium bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                            +{product.storages.length - 2}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-end justify-between gap-2 pt-1">
                    <div>
                      <div className="text-[9px] text-slate-500 uppercase font-semibold">
                        Get up to
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-[#047857] tabular-nums">
                        AED {product.basePrice.toLocaleString()}
                      </div>
                    </div>
                    <Link
                      href={`/products/${pId}`}
                      className="inline-flex items-center gap-1 bg-[#047857] hover:bg-[#065f46] text-white text-[10px] sm:text-xs font-semibold px-3 py-1.5 rounded-full transition shrink-0"
                    >
                      <span>Sell</span>
                      <ArrowRight size={11} />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  };

  const emptyLocationSlots = (4 - (locations.length % 4)) % 4;
  const colSpanMap: Record<number, string> = {
    1: "lg:col-span-1",
    2: "lg:col-span-2",
    3: "lg:col-span-3",
  };
  const whatsappCardSpan = colSpanMap[emptyLocationSlots] || "lg:col-span-1";

  return (
    <div className="w-full bg-white text-[#0f172a]">
      {/* 1. BREADCRUMB + GREEN HERO */}
      <section className="w-full bg-[#052e22] text-white pb-16 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-1">
          <div className="[&_nav]:text-white/75 [&_a]:text-white/80 [&_a:hover]:text-[#6ee7b7] [&_span]:text-white">
            <SeoBreadcrumb
              variant="hub"
              items={[{ name: "Sell Hub & Directory", url: "/sell" }]}
            />
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#6ee7b7]">
              <span className="w-4 h-px bg-[#6ee7b7]" />
              <span>Turn Your Phone Into Cash · Dubai&apos;s #1 Buyout Portal</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.08]">
              {hubOverride?.customH1 || (
                <>
                  Sell Your Phone &amp; Gadgets for{" "}
                  <span className="text-[#6ee7b7]">Instant Cash</span> in Dubai
                </>
              )}
            </h1>

            <p className="text-xs sm:text-sm md:text-base text-white/80 leading-relaxed max-w-xl">
              {hubOverride?.customSubtitle || (
                <>
                  Get a live market quote for your{" "}
                  <strong className="text-white font-semibold">
                    iPhone, Samsung Galaxy, MacBook, iPad
                  </strong>{" "}
                  or other devices and receive cash quickly with free doorstep pickup anywhere in Dubai.
                </>
              )}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <a
                href="#quick-valuation"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#6ee7b7] hover:bg-emerald-300 text-[#052e22] font-bold text-xs sm:text-sm transition"
              >
                <span>Get My Cash Quote</span>
                <ArrowRight size={15} />
              </a>

              <a
                href={`https://wa.me/971555549817?text=${encodeURIComponent(
                  "Hi SellPhoneCash! I want to sell my device in Dubai. Please provide an instant cash estimate."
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

          {/* Right Column */}
          <div className="lg:col-span-6 relative">
            <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-white/20 bg-slate-900 shadow-2xl">
              <Image
                src={hubOverride?.customHeroImage || "/images/dubai-hero-phones.jpg"}
                alt="Sell phones for cash in Dubai"
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>

            <div className="absolute -top-3 right-3 sm:right-6 bg-white text-[#0f172a] border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-xl">
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                Live quote · AED
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#0f172a] mt-0.5">
                {hubOverride?.customQuoteBadge || "Samsung Galaxy S24 Ultra"}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-base sm:text-xl font-extrabold text-[#047857] tabular-nums">
                  {hubOverride?.customQuotePrice
                    ? `AED ${hubOverride.customQuotePrice.toLocaleString()}`
                    : "AED 2,850"}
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

      {/* 2. PRICE CALCULATOR OVERLAPPING BOTTOM OF HERO */}
      <section id="quick-valuation" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-12 relative z-20 scroll-mt-24">
        <QuickEvaluationWidget variant="hub" />
      </section>

      {/* 3. TRUST STATS STRIP + 4. JUMP BUTTONS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-5">
        <TrustStatsBar variant="hub" />

        <nav aria-label="Section shortcuts" className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { label: "Apple", href: "#apple" },
            { label: "Samsung", href: "#samsung" },
            { label: "Laptops & Gaming", href: "#laptops-gaming" },
            { label: "Services", href: "#services" },
            { label: "Pickup Areas", href: "#locations" },
            { label: "FAQ", href: "#faq" },
          ].map((jb) => (
            <a
              key={jb.href}
              href={jb.href}
              className="px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-[#047857] hover:text-[#047857] text-xs font-semibold text-[#0f172a] whitespace-nowrap transition shrink-0"
            >
              {jb.label}
            </a>
          ))}
        </nav>
      </div>

      {/* 5. APPLE, SAMSUNG & LAPTOPS/GAMING */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12">
        {renderHubProductSection(
          "apple",
          "Live Apple Buyout Catalog",
          "Top Apple iPhones & MacBooks We Buy",
          "Live prices. Select any device to view storage options and lock your quote.",
          "/sell/sell-iphone-in-dubai",
          "View All Apple Buyouts",
          appleProducts
        )}

        {renderHubProductSection(
          "samsung",
          "Live Samsung Galaxy Catalog",
          "Top Samsung Galaxy S-Series & Foldables",
          "S24 Ultra, S25, Z Fold & Flip series priced with live daily Dubai market rates.",
          "/sell/sell-samsung-in-dubai",
          "View All Samsung Buyouts",
          samsungProducts
        )}

        {renderHubProductSection(
          "laptops-gaming",
          "Laptops & Gaming",
          "MacBooks, Gaming Laptops & PlayStation Consoles",
          "Dell XPS, Alienware, Sony PS5 Slim, and MacBooks with top cash payouts.",
          "/services",
          "Browse All Categories",
          laptopAndGamingProducts
        )}
      </div>

      {/* 6. WHY PEOPLE CHOOSE (Dark Section, 4 Cards) */}
      <WhyPeopleChooseSection variant="hub" />

      {/* 7. SELL BY SERVICE & CONDITION + 8. PICKUP AREAS + 9. FAQ & CTA BANNER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12 sm:space-y-14">
        {/* 7. Sell By Service & Condition (3 per row desktop, mobile swipe sideways) */}
        <section id="services" className="space-y-4 scroll-mt-24">
          <div className="border-b border-slate-200 pb-3">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#047857] uppercase tracking-wider">
              <Wrench size={13} />
              <span>Dedicated Services</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a] mt-0.5">
              Sell By Service &amp; Condition
            </h2>
          </div>

          <div className="flex overflow-x-auto pb-2 snap-x snap-mandatory gap-3 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-4 no-scrollbar">
            {services.map((svc) => (
              <Link
                key={svc.slug}
                href={`/sell/${svc.slug}`}
                className="w-[76%] min-w-[235px] sm:w-auto sm:min-w-0 shrink-0 snap-start group bg-white border border-slate-200 hover:border-[#047857] rounded-2xl p-4 sm:p-5 transition flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#047857] flex items-center justify-center">
                    <Smartphone size={17} />
                  </div>
                  <h3 className="font-bold text-xs sm:text-sm text-[#0f172a] group-hover:text-[#047857] transition-colors">
                    {svc.h1}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                    {svc.subtitle}
                  </p>
                </div>

                <div className="pt-3 flex items-center justify-between border-t border-slate-100 text-xs font-semibold text-[#047857]">
                  <span>View Payouts &amp; Guide</span>
                  <ArrowRight size={13} />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 8. Pickup Areas (4 per row desktop + dynamic WhatsApp filler card, mobile swipe sideways) */}
        <section id="locations" className="space-y-4 scroll-mt-24">
          <div className="border-b border-slate-200 pb-3">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#047857] uppercase tracking-wider">
              <MapPin size={13} />
              <span>Dubai Doorstep Network</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a] mt-0.5">
              Free 3-Hour Doorstep Pickup Across Dubai
            </h2>
          </div>

          <div className="flex overflow-x-auto pb-2 snap-x snap-mandatory gap-3 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-4 no-scrollbar">
            {locations.map((loc) => (
              <Link
                key={loc.slug}
                href={`/sell/location/${loc.slug}`}
                className="w-[74%] min-w-[225px] sm:w-auto sm:min-w-0 shrink-0 snap-start group bg-white border border-slate-200 hover:border-[#047857] p-4 rounded-2xl transition flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm text-[#0f172a] group-hover:text-[#047857] transition-colors">
                      {loc.locationName}
                    </h3>
                    <span className="text-[10px] font-semibold text-[#047857] bg-emerald-50 px-2 py-0.5 rounded-full shrink-0">
                      {loc.pickupSpeed}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {loc.coverageDescription}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#047857]">
                  <span>Book Pickup in {loc.locationName}</span>
                  <ArrowRight size={13} />
                </div>
              </Link>
            ))}

            {emptyLocationSlots > 0 && (
              <a
                href={`https://wa.me/971555549817?text=${encodeURIComponent(
                  "Hi SellPhoneCash! I want to sell my device in Dubai. Please provide an instant cash estimate."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`hidden sm:flex ${whatsappCardSpan} bg-[#047857] hover:bg-[#065f46] text-white rounded-2xl p-6 items-center justify-center gap-2 font-bold text-sm transition`}
              >
                <MessageCircle size={18} />
                <span>WhatsApp Us Now</span>
              </a>
            )}
          </div>
        </section>

        {/* 9. FAQ + CLOSING BANNER */}
        <div id="faq" className="scroll-mt-24">
          <SeoFaqSection
            variant="hub"
            faqs={hubFaqs}
            title="Frequently Asked Questions About Selling Your Phone in Dubai"
            subtitle="Transparent answers regarding payment, inspection, data security, and free pickup logistics."
          />
        </div>

        <SeoCtaBanner
          variant="hub"
          heading="Ready to Get Top Cash for Your Device Today?"
          subheading="Get a transparent valuation locked for 7 days. Free courier collection anywhere in Dubai within 3 hours."
          quoteButtonText="Find Your Device & Sell"
          quoteLink="#quick-valuation"
          whatsappMessage="Hi SellPhoneCash! I want to sell my device in Dubai. Please provide an instant valuation quote."
        />
      </div>
    </div>
  );
}

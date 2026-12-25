"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import QuickEvaluationWidget from "@/components/QuickEvaluationWidget";
import { api } from "@/lib/api";
import { ProductType } from "@/types";

interface SlideConfig {
  id: string;
  eyebrow: string;
  headline: string;
  watermark: string;
  bgClass: string;
  tabLabel: string;
  fallbackHref: string;
}

const SLIDE_CONFIGS: SlideConfig[] = [
  {
    id: "showcase",
    eyebrow: "Featured Trade-In",
    headline: "Old iPhone. New cash.",
    watermark: "IPHONE",
    bgClass: "bg-gradient-to-br from-[#0d1f3c] via-[#09152b] to-[#050c18]",
    tabLabel: "Showcase",
    fallbackHref: "/services/smartphones/apple",
  },
  {
    id: "galaxy",
    eyebrow: "Sell your Galaxy",
    headline: "Your Galaxy, paid today.",
    watermark: "GALAXY",
    bgClass: "bg-gradient-to-br from-[#5a3b1e] via-[#3c2612] to-[#1d1207]",
    tabLabel: "Samsung",
    fallbackHref: "/services/smartphones/samsung",
  },
  {
    id: "laptops",
    eyebrow: "Sell your Laptop",
    headline: "Laptops into instant cash.",
    watermark: "LAPTOPS",
    bgClass: "bg-gradient-to-br from-[#064e3b] via-[#05382b] to-[#022018]",
    tabLabel: "Laptops",
    fallbackHref: "/services/laptops",
  },
];

function getProductBrandName(p: ProductType): string {
  const b = (p as unknown as { brand?: string | { name?: string } }).brand;
  if (typeof b === "string") return b.toLowerCase();
  if (b && typeof b === "object" && typeof b.name === "string") return b.name.toLowerCase();
  return "";
}

function getProductCategoryText(p: ProductType): string {
  const c = (p as unknown as { category?: string | { slug?: string; name?: string } }).category;
  if (typeof c === "string") return c.toLowerCase();
  if (c && typeof c === "object") return `${c.slug || ""} ${c.name || ""}`.toLowerCase();
  return "";
}

export function pickFirstPopularSamsungPhone(products: ProductType[]): ProductType | null {
  return (
    products.find((p) => {
      const b = getProductBrandName(p);
      const c = getProductCategoryText(p);
      const name = (p.name || "").toLowerCase();
      const isSamsung = b.includes("samsung") || name.includes("samsung") || name.includes("galaxy");
      const isNonPhone = c.includes("tablet") || c.includes("watch") || c.includes("tv") || name.includes("tab ");
      return isSamsung && !isNonPhone;
    }) || null
  );
}

export function pickFirstPopularLaptop(products: ProductType[]): ProductType | null {
  return (
    products.find((p) => {
      const c = getProductCategoryText(p);
      const name = (p.name || "").toLowerCase();
      return (
        c.includes("laptop") ||
        name.includes("macbook") ||
        name.includes("xps") ||
        name.includes("spectre") ||
        name.includes("precision") ||
        name.includes("thinkpad") ||
        name.includes("laptop")
      );
    }) || null
  );
}

export default function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [autoPaused, setAutoPaused] = useState(false);
  const [heroProduct, setHeroProduct] = useState<ProductType | null>(null);
  const [popularProducts, setPopularProducts] = useState<ProductType[]>([]);

  useEffect(() => {
    let active = true;
    async function loadHeroData() {
      const [hero, pop] = await Promise.all([
        api.getHeroProduct().catch(() => null),
        api.getProducts({ isPopular: true }).catch(() => []),
      ]);
      if (!active) return;
      if (hero && hero.name) setHeroProduct(hero);
      const popList = Array.isArray(pop) ? pop.filter((p) => p.isPopular) : [];
      if (popList.length > 0) {
        setPopularProducts(popList);
      } else if (Array.isArray(pop) && pop.length > 0) {
        setPopularProducts(pop);
      } else {
        const all = await api.getProducts().catch(() => []);
        if (active && Array.isArray(all)) {
          const filtered = all.filter((p) => p.isPopular);
          setPopularProducts(filtered.length > 0 ? filtered : all);
        }
      }
    }
    loadHeroData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (autoPaused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDE_CONFIGS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [autoPaused]);

  const slideData = useMemo(() => {
    const samsungPhone = pickFirstPopularSamsungPhone(popularProducts);
    const laptop = pickFirstPopularLaptop(popularProducts);
    const matchedProducts: (ProductType | null)[] = [heroProduct, samsungPhone, laptop];

    return SLIDE_CONFIGS.map((cfg, idx) => {
      const prod = matchedProducts[idx];
      const prodId = prod ? prod.id || prod._id : null;
      const price =
        prod && typeof prod.basePrice === "number" && prod.basePrice > 0
          ? prod.basePrice
          : null;
      const image = prod?.images?.frontView || null;

      return {
        ...cfg,
        tabLabel: idx === 0 && prod?.name ? prod.name : cfg.tabLabel,
        matchedName: prod?.name || null,
        matchedPrice: price,
        matchedImage: image,
        ctaHref: prodId ? `/products/${prodId}` : cfg.fallbackHref,
      };
    });
  }, [heroProduct, popularProducts]);

  const current = slideData[activeSlide];

  const handleSelectSlide = (idx: number) => {
    setAutoPaused(true);
    setActiveSlide(idx);
  };

  const handlePrev = () => {
    setAutoPaused(true);
    setActiveSlide((prev) => (prev - 1 + SLIDE_CONFIGS.length) % SLIDE_CONFIGS.length);
  };

  const handleNext = () => {
    setAutoPaused(true);
    setActiveSlide((prev) => (prev + 1) % SLIDE_CONFIGS.length);
  };

  return (
    <div className="w-full">
      {/* Full-Width Hero Slider */}
      <section
        aria-label="Featured trade-in offers"
        className={`relative w-full overflow-hidden text-white transition-colors duration-500 ${current.bgClass}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 top-6 flex justify-center lg:justify-end lg:pr-16 overflow-hidden opacity-[0.06]"
        >
          <span className="text-[96px] sm:text-[150px] lg:text-[210px] font-black tracking-tight leading-none">
            {current.watermark}
          </span>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-20 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 text-center lg:text-left space-y-4">
              <h1 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-emerald-300">
                Turn Your Old Devices Into Instant Cash
              </h1>

              <p className="text-xs sm:text-sm font-medium text-white/80">
                {current.eyebrow}
              </p>

              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-white">
                {current.headline}
              </h2>

              <p className="text-sm sm:text-base text-white/75 max-w-lg mx-auto lg:mx-0 leading-relaxed">
                Free doorstep pickup within 3 hours, instant valuation, and same-day payment across the UAE.
              </p>

              {/* CTA + Database Product Name & BasePrice */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  href={current.ctaHref}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-slate-100 text-slate-950 font-semibold text-sm transition shadow-sm"
                >
                  <span>Get my price</span>
                  <ArrowRight size={15} />
                </Link>

                {current.matchedName && current.matchedPrice !== null && (
                  <div className="text-center sm:text-left">
                    <div className="text-xs text-white/75">
                      {current.matchedName} · Get up to
                    </div>
                    <div className="text-xl sm:text-2xl font-bold text-white tabular-nums">
                      AED {current.matchedPrice.toLocaleString()}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Database Product Image on Clean Rounded Panel */}
            <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
              {current.matchedImage ? (
                <Link
                  href={current.ctaHref}
                  className="bg-white rounded-3xl p-4 sm:p-6 shadow-2xl border border-white/20 w-56 h-56 sm:w-72 sm:h-72 lg:w-80 lg:h-80 flex items-center justify-center transition-transform duration-300 hover:scale-[1.02]"
                >
                  <img
                    src={current.matchedImage}
                    alt={current.matchedName || current.headline}
                    loading={activeSlide === 0 ? "eager" : "lazy"}
                    className="w-full h-full object-contain"
                  />
                </Link>
              ) : (
                <div className="w-56 h-56 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-3xl bg-white/10 border border-white/15" />
              )}
            </div>
          </div>

          {/* Bottom Slider Selector Pills + Arrows */}
          <div className="mt-8 flex items-center justify-between gap-4">
            <div className="flex items-center justify-center lg:justify-start gap-2.5 sm:gap-3 flex-wrap w-full lg:w-auto">
              {slideData.map((s, idx) => {
                const isActive = idx === activeSlide;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectSlide(idx)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left transition cursor-pointer ${
                      isActive
                        ? "bg-white text-slate-950 border-white shadow-md"
                        : "bg-white/10 text-white border-white/15 hover:bg-white/15"
                    }`}
                  >
                    {s.matchedImage && (
                      <div className="w-7 h-7 rounded-md bg-white p-0.5 shrink-0 hidden sm:flex items-center justify-center overflow-hidden">
                        <img
                          src={s.matchedImage}
                          alt={s.tabLabel}
                          loading="lazy"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}
                    <div>
                      <div className="text-xs font-semibold leading-tight max-w-[140px] truncate">
                        {s.tabLabel}
                      </div>
                      {s.matchedPrice !== null && (
                        <div
                          className={`text-[10px] leading-tight ${
                            isActive ? "text-slate-600" : "text-white/70"
                          }`}
                        >
                          Get up to AED {s.matchedPrice.toLocaleString()}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous slide"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next slide"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Price Calculator (Same width as sections below without editing QuickEvaluationWidget.tsx) */}
      <div className="-mt-12 sm:-mt-14 relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 [&>div]:max-w-none">
        <QuickEvaluationWidget />
      </div>
    </div>
  );
}

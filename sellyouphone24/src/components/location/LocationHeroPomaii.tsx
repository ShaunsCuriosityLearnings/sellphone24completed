"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { 
  MapPin, 
  Search, 
  Smartphone, 
  Laptop, 
  Tablet, 
  Watch, 
  Gamepad2, 
  Tv,
  ArrowRight, 
  Sparkles, 
  CheckCircle2,
  ChevronDown
} from "lucide-react";
import { LocationPageData } from "@/lib/seoData";
import { CategoryType, BrandType, ProductType } from "@/types";

interface LocationHeroPomaiiProps {
  page: LocationPageData;
  customH1?: string;
  customSubtitle?: string;
  customHeroImage?: string;
  categories?: CategoryType[];
  brands?: BrandType[];
  products?: ProductType[];
}

const DEFAULT_CATEGORIES: CategoryType[] = [
  { id: "smartphones", name: "Smartphones", slug: "smartphones", description: "", image: "" },
  { id: "laptops", name: "Laptops & MacBooks", slug: "laptops", description: "", image: "" },
  { id: "tablets", name: "Tablets & iPads", slug: "tablets", description: "", image: "" },
  { id: "smartwatches", name: "Smartwatches", slug: "smartwatches", description: "", image: "" },
  { id: "games", name: "Gaming Consoles", slug: "games", description: "", image: "" },
  { id: "tvs", name: "Smart TVs", slug: "tvs", description: "", image: "" },
];

const DUBAI_LOCATIONS = [
  { slug: "dubai-marina", name: "Dubai Marina" },
  { slug: "downtown-dubai", name: "Downtown Dubai" },
  { slug: "business-bay", name: "Business Bay" },
  { slug: "jlt", name: "JLT (Jumeirah Lake Towers)" },
  { slug: "palm-jumeirah", name: "Palm Jumeirah" },
  { slug: "al-barsha", name: "Al Barsha" },
  { slug: "deira", name: "Deira" },
  { slug: "bur-dubai", name: "Bur Dubai" },
  { slug: "dubai-silicon-oasis", name: "Dubai Silicon Oasis" },
];

export default function LocationHeroPomaii({ 
  page, 
  customH1, 
  customSubtitle,
  customHeroImage,
  categories = DEFAULT_CATEGORIES,
  brands = [],
  products = []
}: LocationHeroPomaiiProps) {
  const activeCategories = categories.length > 0 ? categories : DEFAULT_CATEGORIES;

  const defaultHeroFallback = "/images/dubai-hero-phones.jpg";
  const [imgSrc, setImgSrc] = useState<string>(customHeroImage || page.heroImage || defaultHeroFallback);

  React.useEffect(() => {
    setImgSrc(customHeroImage || page.heroImage || defaultHeroFallback);
  }, [customHeroImage, page.heroImage]);

  const [selectedCategory, setSelectedCategory] = useState<string>(activeCategories[0]?.slug || "smartphones");
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [selectedModel, setSelectedModel] = useState<string>("all");
  const [selectedLocation, setSelectedLocation] = useState<string>(page.slug);

  // Available brands from DB matching selected category
  const availableBrands = useMemo(() => {
    // 1. Try matching from brands list with category metadata or products correlation
    const matching = brands.filter((b) => {
      if (b.categories && b.categories.length > 0) {
        return b.categories.some((c: any) => {
          const s = typeof c === "string" ? c : c.slug || c.name;
          return (s || "").toLowerCase() === selectedCategory.toLowerCase();
        });
      }
      if (products && products.length > 0) {
        return products.some((p) => 
          ((p.brand || "").toLowerCase() === (b.name || "").toLowerCase() || (p.brand || "").toLowerCase() === (b.slug || "").toLowerCase()) &&
          (p.category || "").toLowerCase() === selectedCategory.toLowerCase()
        );
      }
      return false;
    });

    if (matching.length > 0) {
      return matching;
    }

    // 2. Otherwise derive directly from products in that category
    const brandNames = Array.from(new Set(
      products
        .filter(p => (p.category || "").toLowerCase() === selectedCategory.toLowerCase())
        .map(p => p.brand)
        .filter(Boolean)
    ));
    if (brandNames.length > 0) {
      return brandNames.map(b => ({ slug: b.toLowerCase(), name: b }));
    }

    // 3. Fallback for smartphones
    if (selectedCategory.toLowerCase().includes("phone") || selectedCategory.toLowerCase().includes("smartphones")) {
      return [
        { slug: "apple", name: "Apple" },
        { slug: "samsung", name: "Samsung" },
        { slug: "google", name: "Google" },
        { slug: "oneplus", name: "OnePlus" },
      ];
    }

    return brands;
  }, [brands, products, selectedCategory]);

  // Available models from DB matching category & brand
  const availableModels = useMemo(() => {
    return products.filter(p => {
      const matchCat = (p.category || "").toLowerCase() === selectedCategory.toLowerCase();
      const matchBrand = selectedBrand === "all" || (p.brand || "").toLowerCase() === selectedBrand.toLowerCase();
      return matchCat && matchBrand;
    });
  }, [products, selectedCategory, selectedBrand]);

  // Calculate destination URL pointing to real database page
  const targetSearchUrl = useMemo(() => {
    if (selectedModel !== "all") {
      const prod = products.find(p => String(p.id || (p as any)._id) === selectedModel || p.slug === selectedModel);
      if (prod) {
        return prod.id ? `/products/${prod.id}` : (prod.slug ? `/sell/model/${prod.slug}` : `/products/${selectedModel}`);
      }
      return `/products/${selectedModel}`;
    }
    if (selectedBrand !== "all") {
      return `/services/${selectedCategory}/${selectedBrand}`;
    }
    return selectedCategory === "any-device" ? "/sell-any-device" : `/services/${selectedCategory}`;
  }, [selectedModel, selectedBrand, selectedCategory, products]);

  return (
    <section className="relative w-full">
      {/* 1. DARK GREEN HERO */}
      <div className="w-full bg-[#052e22] text-white pt-4 sm:pt-6 pb-16 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#6ee7b7]">
              <span className="w-4 h-px bg-[#6ee7b7]" />
              <span>Doorstep Tech Buyback · {page.locationName}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.08] text-white">
              {customH1 ? (
                customH1
              ) : (
                <>
                  Sell Your Tech.{" "}
                  <span className="block text-[#6ee7b7]">Get Instant Cash.</span>
                </>
              )}
            </h1>

            <p className="text-xs sm:text-sm lg:text-base text-white/80 leading-relaxed max-w-lg">
              {customSubtitle ||
                `Complimentary licensed courier collection across ${page.locationName} in under ${page.pickupSpeed}. On-the-spot device testing with immediate cash or bank transfer.`}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 bg-[#6ee7b7] hover:bg-emerald-300 text-[#052e22] font-bold text-xs sm:text-sm px-6 py-3 rounded-full transition"
              >
                <span>Instant Valuation</span>
                <ArrowRight size={15} />
              </Link>

              <a
                href={`https://wa.me/971555549817?text=${encodeURIComponent(
                  `Hi SellPhoneCash! I am in ${page.locationName} and want to sell my device for instant cash. Please send courier pickup details.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-white/25 hover:bg-white/10 text-white font-semibold text-xs sm:text-sm px-6 py-3 rounded-full transition"
              >
                <span>WhatsApp Dispatch</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] font-medium text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[#6ee7b7]" />
                <span>Zero Pickup Fee</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[#6ee7b7]" />
                <span>100% Data Wiped</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[#6ee7b7]" />
                <span>Cash in Hand</span>
              </span>
            </div>
          </div>

          {/* RIGHT COLUMN: Area Photo */}
          <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
            <div className="relative w-full max-w-[520px] rounded-2xl overflow-hidden border-2 border-white/20 bg-slate-900 shadow-2xl">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src={imgSrc}
                  alt={`Sell Your Phone in ${page.locationName}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 520px"
                  priority
                  onError={() => setImgSrc(defaultHeroFallback)}
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              </div>

              <div className="absolute bottom-3.5 inset-x-3.5 flex items-center justify-between pointer-events-none">
                <div className="flex items-center gap-1.5 bg-white text-[#0f172a] px-3 py-1 rounded-full text-xs font-bold shadow">
                  <MapPin size={12} className="text-[#047857]" />
                  <span>{page.locationName}</span>
                </div>
                <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#047857] text-white shadow">
                  {page.pickupSpeed}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. FLOATING SEARCH BAR OVERLAPPING HERO */}
      <div className="relative -mt-8 sm:-mt-10 z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-3 sm:p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 lg:gap-0 lg:divide-x divide-slate-200 items-center">
            <div className="lg:col-span-3 px-2 sm:px-3">
              <label className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                <Smartphone size={11} className="text-[#047857]" />
                <span>Category</span>
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setSelectedBrand("all");
                  setSelectedModel("all");
                }}
                className="w-full bg-transparent font-semibold text-xs sm:text-sm text-[#0f172a] focus:outline-none cursor-pointer truncate mt-1"
              >
                {activeCategories.map((cat) => (
                  <option key={cat.id || cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3 px-2 sm:px-3">
              <label className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                <Sparkles size={11} className="text-[#047857]" />
                <span>Brand</span>
              </label>
              <select
                value={selectedBrand}
                onChange={(e) => {
                  setSelectedBrand(e.target.value);
                  setSelectedModel("all");
                }}
                className="w-full bg-transparent font-semibold text-xs sm:text-sm text-[#0f172a] focus:outline-none cursor-pointer truncate mt-1"
              >
                <option value="all">All Brands</option>
                {availableBrands.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3 px-2 sm:px-3">
              <label className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                <Laptop size={11} className="text-[#047857]" />
                <span>Target Model</span>
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full bg-transparent font-semibold text-xs sm:text-sm text-[#0f172a] focus:outline-none cursor-pointer truncate mt-1"
              >
                <option value="all">All Available Models</option>
                {availableModels.slice(0, 15).map((m) => (
                  <option key={m.id || (m as any)._id} value={m.slug || String(m.id || (m as any)._id)}>
                    {m.name} (AED {m.basePrice})
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3 lg:pl-3">
              <Link
                href={targetSearchUrl}
                className="w-full flex items-center justify-center gap-2 bg-[#047857] hover:bg-[#065f46] text-white font-semibold text-xs sm:text-sm py-3 px-5 rounded-xl transition cursor-pointer"
              >
                <Search size={14} />
                <span>Calculate Value</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

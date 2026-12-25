"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  RotateCcw,
  CheckCircle2,
  Smartphone,
  AlertCircle,
} from "lucide-react";
import { api } from "@/lib/api";
import { BuyProductType } from "@/types";
import BuyProductCard from "@/components/buy-phones/BuyProductCard";
import BuyFilterBar, { SortOption } from "@/components/buy-phones/BuyFilterBar";

interface BuyPhonesClientProps {
  initialProducts?: BuyProductType[];
  initialBrands?: string[];
}

export default function BuyPhonesClient({
  initialProducts = [],
  initialBrands = [],
}: BuyPhonesClientProps) {
  const [products, setProducts] = useState<BuyProductType[]>(initialProducts);
  const [apiBrands, setApiBrands] = useState<string[]>(initialBrands);
  const [loading, setLoading] = useState(initialProducts.length === 0);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const urlInitialized = useRef(false);

  // Search, Filter, Sort, and Pagination State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [minPrice, setMinPrice] = useState("all");
  const [maxPrice, setMaxPrice] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [activeCategory, setActiveCategory] = useState("all");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [showAllDevices, setShowAllDevices] = useState(false);

  // Sync URL search query parameters (from navbar filters or external links)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);

    const br = sp.get("brand");
    if (br) setSelectedBrand(br);

    const budget = sp.get("budget");
    if (budget === "under-1500") {
      setMinPrice("0");
      setMaxPrice("1500");
    } else if (budget === "1500-3000") {
      setMinPrice("1500");
      setMaxPrice("3000");
    } else if (budget === "above-3000") {
      setMinPrice("3000");
      setMaxPrice("8000");
    }

    const search = sp.get("search");
    if (search) setSearchQuery(search);

    const cat = sp.get("category");
    if (cat) setActiveCategory(cat);

    urlInitialized.current = true;
  }, []);

  // Keep URL query parameters synchronized with active filters
  useEffect(() => {
    if (typeof window === "undefined" || !urlInitialized.current) return;
    const params = new URLSearchParams();
    if (activeCategory !== "all") params.set("category", activeCategory);
    if (selectedBrand !== "all") params.set("brand", selectedBrand);
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    if (minPrice === "0" && maxPrice === "1500") params.set("budget", "under-1500");
    else if (minPrice === "1500" && maxPrice === "3000") params.set("budget", "1500-3000");
    else if (minPrice === "3000" && maxPrice === "8000") params.set("budget", "above-3000");

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [activeCategory, selectedBrand, searchQuery, minPrice, maxPrice]);

  // Client fallback fetch if server fetch failed or returned empty
  const loadData = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const [prodData, brandData] = await Promise.all([
        api.getBuyProducts(),
        api.getBuyBrands().catch(() => []),
      ]);

      if (Array.isArray(prodData)) {
        setProducts(prodData);
      }
      if (Array.isArray(brandData) && brandData.length > 0) {
        setApiBrands(
          brandData.map((b: any) => String(b.name || "").trim()).filter(Boolean)
        );
      }
    } catch (err: any) {
      console.error("Failed to fetch buy products:", err);
      setFetchError(err?.message || "Unable to load devices right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialProducts.length === 0) {
      loadData();
    }
  }, [initialProducts.length, loadData]);

  // Helper to match a product against a category slug
  const matchesCategory = useCallback((phone: BuyProductType, cat: string) => {
    if (cat === "all") return true;
    const catLower = cat.toLowerCase();
    if (catLower === "flagship") {
      return (
        phone.price >= 2500 ||
        phone.title.toLowerCase().includes("pro") ||
        phone.title.toLowerCase().includes("ultra")
      );
    }
    if (catLower === "mid-range") {
      return phone.price >= 1500 && phone.price < 2500;
    }
    if (catLower === "budget") {
      return phone.price < 1500;
    }
    const prodCat = (phone.category || "smartphones").toLowerCase();
    const prodTitle = (phone.title || "").toLowerCase();
    return (
      prodCat.includes(catLower) ||
      prodTitle.includes(catLower) ||
      (catLower === "smartphones" &&
        (prodCat.includes("phone") || prodCat.includes("mobile")))
    );
  }, []);

  // Category-specific brands with live counts
  const categoryBrands = useMemo(() => {
    const counts = new Map<string, number>();
    products.forEach((p) => {
      if (!matchesCategory(p, activeCategory)) return;
      const b = p.brand?.trim();
      if (!b) return;
      counts.set(b, (counts.get(b) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products, activeCategory, matchesCategory]);

  // Available brands derived from active category (or all products)
  const availableBrands = useMemo(() => {
    if (activeCategory !== "all" && categoryBrands.length > 0) {
      return categoryBrands.map((b) => b.name);
    }
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.brand) set.add(p.brand.trim());
    });
    if (set.size === 0) {
      apiBrands.forEach((b) => set.add(b));
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products, apiBrands, activeCategory, categoryBrands]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedBrand !== "all" ||
    minPrice !== "all" ||
    maxPrice !== "all" ||
    activeCategory !== "all";

  const activeFilterCount = [
    searchQuery.trim() !== "",
    selectedBrand !== "all",
    minPrice !== "all" || maxPrice !== "all",
    activeCategory !== "all",
  ].filter(Boolean).length;

  const handleResetAllFilters = () => {
    setSearchQuery("");
    setSelectedBrand("all");
    setMinPrice("all");
    setMaxPrice("all");
    setSortBy("featured");
    setActiveCategory("all");
  };

  // Filtered and Sorted Products (always runs across ALL products)
  const filteredProducts = useMemo(() => {
    const result = products.filter((phone) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = phone.title?.toLowerCase().includes(q);
        const matchesBrand = phone.brand?.toLowerCase().includes(q);
        const matchesModel = phone.model?.toLowerCase().includes(q);
        const matchesCondition = phone.condition?.toLowerCase().includes(q);
        const matchesStorage = phone.selectedStorage?.toLowerCase().includes(q);
        if (
          !matchesTitle &&
          !matchesBrand &&
          !matchesModel &&
          !matchesCondition &&
          !matchesStorage
        ) {
          return false;
        }
      }

      if (!matchesCategory(phone, activeCategory)) {
        return false;
      }

      if (
        selectedBrand !== "all" &&
        phone.brand?.toLowerCase() !== selectedBrand.toLowerCase()
      ) {
        return false;
      }

      if (minPrice !== "all" && phone.price < Number(minPrice)) {
        return false;
      }
      if (maxPrice !== "all" && phone.price > Number(maxPrice)) {
        return false;
      }

      return true;
    });

    if (sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      result.sort((a, b) => (b.rating || 4.8) - (a.rating || 4.8));
    }

    return result;
  }, [
    products,
    searchQuery,
    activeCategory,
    selectedBrand,
    minPrice,
    maxPrice,
    sortBy,
    matchesCategory,
  ]);

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900">
      {/* Compact Dark Hero Section */}
      <section className="bg-[#061813] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-5 sm:pt-9 sm:pb-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            {/* Left: Breadcrumb, Heading, Copy & CTAs */}
            <div className="lg:col-span-7 space-y-4">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1.5 text-xs text-slate-400"
              >
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
                <span>/</span>
                <span className="text-white font-medium">Buy Phones</span>
              </nav>

              <div className="space-y-2.5">
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.12]">
                  Find Your Perfect Phone <br />
                  Buy Your <span className="text-emerald-400">Dreams</span>
                </h1>
                <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                  Individually inspected smartphones, tablets, laptops, and consoles available for immediate purchase in Dubai.
                </p>
              </div>

              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      document
                        .getElementById("featured-phones-section")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Browse Devices
                  </button>

                  <a
                    href="https://wa.me/971555549817"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/15 text-xs sm:text-sm font-semibold transition-colors"
                  >
                    WhatsApp Desk
                  </a>
                </div>

                {!loading && !fetchError && (
                  <p className="text-xs text-slate-300">
                    <span className="font-bold text-white tabular-nums">
                      {filteredProducts.length}
                    </span>{" "}
                    {filteredProducts.length === 1 ? "device" : "devices"} available
                  </p>
                )}
              </div>
            </div>

            {/* Right: Existing 3-Phone Showcase Inside Clean White Frame */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="w-full max-w-md bg-white rounded-2xl p-3 sm:p-5 shadow-xl">
                <div className="grid grid-cols-3 items-center gap-2 h-40 sm:h-52">
                  <div className="relative w-full h-32 sm:h-44">
                    <Image
                      src="/products/samsung (1).jpg"
                      alt="Samsung Galaxy S24 Ultra"
                      fill
                      loading="lazy"
                      className="object-contain"
                      sizes="(max-width: 640px) 96px, 140px"
                    />
                  </div>

                  <div className="relative w-full h-36 sm:h-48">
                    <Image
                      src="/products/iphone-pro-max.jpg"
                      alt="Apple iPhone 16 Pro Max"
                      fill
                      priority
                      fetchPriority="high"
                      className="object-contain"
                      sizes="(max-width: 640px) 112px, 160px"
                    />
                  </div>

                  <div className="relative w-full h-32 sm:h-44">
                    <Image
                      src="/products/iphone (4).jpg"
                      alt="Apple iPhone 15 Pro"
                      fill
                      loading="lazy"
                      className="object-contain"
                      sizes="(max-width: 640px) 96px, 140px"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Bottom Trust Points (Existing 2 points only) */}
          <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-y-2 gap-x-8 text-xs text-slate-300">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
              <span>32-Point Hardware Inspection</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
              <span>Clean IMEI &amp; Factory Unlocked</span>
            </span>
          </div>
        </div>
      </section>

      {/* Main Storefront Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Sticky Search, Category Tabs & Filter Toolbar */}
        <div className="sticky top-[142px] lg:top-[68px] z-30">
          <BuyFilterBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            activeCategory={activeCategory}
            setActiveCategory={(val) => {
              setActiveCategory(val);
              setSelectedBrand("all");
            }}
            selectedBrand={selectedBrand}
            setSelectedBrand={setSelectedBrand}
            availableBrands={availableBrands}
            categoryBrands={categoryBrands}
            minPrice={minPrice}
            maxPrice={maxPrice}
            setPriceRange={(min, max) => {
              setMinPrice(min);
              setMaxPrice(max);
            }}
            sortBy={sortBy}
            setSortBy={setSortBy}
            mobileFiltersOpen={mobileFiltersOpen}
            setMobileFiltersOpen={setMobileFiltersOpen}
            hasActiveFilters={hasActiveFilters}
            activeFilterCount={activeFilterCount}
            onResetAll={handleResetAllFilters}
          />
        </div>

        {/* Primary Product Catalog Grid */}
        <section id="featured-phones-section" aria-label="Product catalog" className="space-y-6">
          <h2 className="sr-only">Available Devices</h2>
          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden animate-pulse flex flex-row lg:flex-col p-3 lg:p-0 gap-3.5 lg:gap-0"
                >
                  <div className="w-[112px] h-[112px] lg:w-full lg:h-auto lg:aspect-[4/3] bg-slate-100 rounded-xl lg:rounded-none shrink-0" />
                  <div className="flex-1 lg:p-4 space-y-3">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                    <div className="h-4 w-3/4 bg-slate-200 rounded" />
                    <div className="h-3 w-1/2 bg-slate-100 rounded" />
                    <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                      <div className="h-5 w-20 bg-slate-200 rounded" />
                      <div className="h-8 w-16 bg-slate-100 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : fetchError ? (
            <div className="bg-white border border-rose-200 rounded-2xl py-12 px-6 text-center space-y-3">
              <AlertCircle className="w-9 h-9 text-rose-500 mx-auto" />
              <h3 className="text-base font-semibold text-slate-900">
                Could not load inventory
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                {fetchError}
              </p>
              <button
                type="button"
                onClick={loadData}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition cursor-pointer mt-2"
              >
                <RotateCcw size={13} />
                <span>Try again</span>
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl py-14 px-6 text-center space-y-3">
              <Smartphone className="w-9 h-9 text-slate-400 mx-auto" />
              <h3 className="text-base font-semibold text-slate-900">
                No matching devices found
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Try clearing one or more filters, or search for a different model or storage size.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetAllFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition cursor-pointer mt-2"
                >
                  <RotateCcw size={13} />
                  <span>Clear all filters</span>
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
                {filteredProducts.map((phone, index) => {
                  let visibilityClass = "";
                  if (!showAllDevices) {
                    if (index >= 16) {
                      visibilityClass = "!hidden";
                    } else if (index >= 10) {
                      visibilityClass = "!hidden lg:!flex";
                    }
                  }
                  return (
                    <BuyProductCard
                      key={phone.id || (phone as any)._id || phone.slug}
                      phone={phone}
                      className={visibilityClass}
                    />
                  );
                })}
              </div>

              {!showAllDevices && filteredProducts.length > 10 && (
                <div
                  className={`flex justify-center pt-2 ${
                    filteredProducts.length <= 16 ? "lg:hidden" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setShowAllDevices(true)}
                    className="w-full sm:w-auto px-7 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-900 text-xs sm:text-sm font-semibold shadow-2xs transition cursor-pointer"
                  >
                    Show more devices
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Understated Storefront Inspection Footer Note */}
        <div className="border-t border-slate-200 pt-6 pb-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
              <span>32-Point Hardware Inspection</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
              <span>Clean IMEI &amp; Factory Unlocked</span>
            </span>
          </div>
          <a
            href="https://wa.me/971555549817"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-700 hover:text-emerald-700 font-medium transition-colors"
          >
            Questions about a unit? Message +971 55 554 9817
          </a>
        </div>
      </div>
    </div>
  );
}


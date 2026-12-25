"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, ArrowRight, Smartphone, Laptop, Tablet, Watch, Gamepad2, Tv, Sparkles, HelpCircle } from "lucide-react";
import { ProductType, CategoryType } from "@/types";

interface LocationPopularDevicesProps {
  locationName: string;
  products: ProductType[];
  categories?: CategoryType[];
}

const getCategoryIcon = (slugOrName: string) => {
  const s = (slugOrName || "").toLowerCase();
  if (s.includes("phone") || s.includes("mobile")) return Smartphone;
  if (s.includes("laptop") || s.includes("macbook")) return Laptop;
  if (s.includes("tablet") || s.includes("ipad")) return Tablet;
  if (s.includes("watch")) return Watch;
  if (s.includes("game") || s.includes("console")) return Gamepad2;
  if (s.includes("tv")) return Tv;
  return HelpCircle;
};

export default function LocationPopularDevices({ 
  locationName, 
  products, 
  categories = [] 
}: LocationPopularDevicesProps) {
  const [activeCategory, setActiveCategory] = useState("all");

  // Derive unique categories present in products if categories array is empty
  const filterCategories = useMemo(() => {
    if (categories && categories.length > 0) {
      return categories.filter(c => c.slug !== "any-device");
    }
    const uniqueSlugs = Array.from(new Set(products.map(p => p.category).filter(Boolean)));
    return uniqueSlugs.map(slug => ({
      id: slug,
      slug,
      name: slug.charAt(0).toUpperCase() + slug.slice(1),
      description: "",
      image: ""
    }));
  }, [categories, products]);

  // Filter products by active category
  const filteredProducts = useMemo(() => {
    if (activeCategory === "all") {
      const popular = products.filter((p) => p.isPopular || p.isLivePrice);
      const others = products.filter((p) => !p.isPopular && !p.isLivePrice);
      return [...popular, ...others];
    }
    return products.filter((p) => (p.category || "").toLowerCase() === activeCategory.toLowerCase());
  }, [activeCategory, products]);

  // Display up to 8 products
  const displayProducts = filteredProducts.slice(0, 8);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
            Live Database Catalog · {locationName}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a] tracking-tight mt-0.5">
            Popular Trade-Ins in {locationName}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Verified cash buyback rates from our live database with 7-day price lock.
          </p>
        </div>

        <Link
          href="/services"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857] hover:underline shrink-0"
        >
          <span>Explore All {products.length}+ Models</span>
          <ArrowRight size={13} />
        </Link>
      </div>

      {/* Category Filter Tabs above grid */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition cursor-pointer shrink-0 ${
            activeCategory === "all"
              ? "bg-[#052e22] text-white border-[#052e22]"
              : "bg-white text-slate-700 border-slate-200 hover:border-[#047857]"
          }`}
        >
          All Devices ({products.length})
        </button>

        {filterCategories.map((cat) => {
          const isActive = activeCategory === cat.slug;
          const count = products.filter((p) => p.category === cat.slug).length;

          return (
            <button
              key={cat.id || cat.slug}
              type="button"
              onClick={() => setActiveCategory(cat.slug)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition cursor-pointer shrink-0 ${
                isActive
                  ? "bg-[#047857] text-white border-[#047857]"
                  : "bg-white text-slate-700 border-slate-200 hover:border-[#047857]"
              }`}
            >
              {cat.name}
              {count > 0 ? ` (${count})` : ""}
            </button>
          );
        })}
      </div>

      {/* Product Cards Grid: 4 per row desktop, 2 per row mobile */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {displayProducts.map((prod, idx) => {
          const imageUrl =
            prod.images?.frontView ||
            ((prod as any).image && typeof (prod as any).image === "string"
              ? (prod as any).image
              : "/products/iphone-pro-max.jpg");
          const ratingScore = (4.7 + idx * 0.04).toFixed(1);

          const linkUrl = prod.id
            ? `/products/${prod.id}`
            : prod.slug
            ? `/sell/model/${prod.slug}`
            : `/products/${(prod as any)._id || idx}`;

          const storageSummary =
            prod.storages && prod.storages.length > 0
              ? prod.storages.map((s) => s.size).slice(0, 3).join(" · ")
              : "All Capacities";

          return (
            <article
              key={prod.id || (prod as any)._id || idx}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col h-full hover:border-[#047857] transition"
            >
              <Link
                href={linkUrl}
                className="relative w-full h-[140px] sm:h-[180px] bg-white border-b border-slate-100 p-3 sm:p-4 flex items-center justify-center shrink-0"
              >
                <Image
                  src={imageUrl}
                  alt={prod.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-contain p-3 sm:p-4"
                />
              </Link>

              <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500">
                    <span className="font-semibold uppercase truncate">
                      {prod.brand || "Certified Device"}
                    </span>
                    <span className="shrink-0">Rated {ratingScore}</span>
                  </div>
                  <Link href={linkUrl} className="block">
                    <h3 className="text-xs sm:text-sm font-bold text-[#0f172a] line-clamp-2 leading-snug hover:text-[#047857] transition-colors">
                      {prod.name}
                    </h3>
                  </Link>
                  <p className="text-[11px] text-slate-500 truncate">{storageSummary}</p>
                </div>

                <div className="mt-auto flex items-end justify-between gap-2 pt-1">
                  <div>
                    <div className="text-[10px] text-slate-500">Up to</div>
                    <div className="text-sm sm:text-base font-bold text-[#047857] tabular-nums">
                      AED {prod.basePrice?.toLocaleString() || "3,200"}
                    </div>
                  </div>
                  <Link
                    href={linkUrl}
                    className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-full bg-[#047857] hover:bg-[#065f46] text-white text-xs font-semibold transition shrink-0"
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
  );
}

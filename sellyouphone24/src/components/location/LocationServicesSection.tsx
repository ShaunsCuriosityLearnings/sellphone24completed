"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { 
  Smartphone, 
  Laptop, 
  Tablet, 
  Watch, 
  Gamepad2, 
  Tv, 
  HelpCircle, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles,
  Zap
} from "lucide-react";
import { CategoryType, BrandType, ProductType } from "@/types";

interface LocationServicesSectionProps {
  locationName: string;
  pickupSpeed?: string;
  categories?: CategoryType[];
  brands?: BrandType[];
  products?: ProductType[];
}

const DEFAULT_CATEGORIES: CategoryType[] = [
  { id: "smartphones", name: "Smartphones", slug: "smartphones", description: "Instant cash for iPhones, Samsung Galaxy & flagship phones.", image: "/products/iphone-pro-max.jpg" },
  { id: "laptops", name: "Laptops & MacBooks", slug: "laptops", description: "Top cash payouts for MacBooks, Dell XPS & gaming laptops.", image: "/products/macbook-pro.webp" },
  { id: "tablets", name: "Tablets & iPads", slug: "tablets", description: "Same-day buyback for iPads, Galaxy Tabs & Surface tablets.", image: "/products/ipad-pro-m4.webp" },
  { id: "smartwatches", name: "Smartwatches", slug: "smartwatches", description: "Cash offers for Apple Watch Ultra, Galaxy Watch & wearables.", image: "/products/apple-watch-ultra.webp" },
  { id: "games", name: "Gaming Consoles", slug: "games", description: "Sell PlayStation 5, Xbox Series X & Nintendo Switch systems.", image: "/products/gaming-console.webp" },
  { id: "tvs", name: "Smart TVs", slug: "tvs", description: "Doorstep inspection and buyback for OLED, QLED & 4K Smart TVs.", image: "/products/smart-tv.webp" },
];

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

export default function LocationServicesSection({ 
  locationName, 
  pickupSpeed = "Within 2 Hours",
  categories = [],
  brands = [],
  products = []
}: LocationServicesSectionProps) {
  const activeCategories = categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  
  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
          Live Database Services
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a] tracking-tight mt-1">
          Doorstep Services Available in {locationName}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mt-1">
          Free collection arriving {pickupSpeed} to all residential towers and corporate offices across {locationName}.
        </p>
      </div>

      {/* 2-col desktop, 1-col mobile + All Services Directory card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {activeCategories.map((cat, idx) => {
          const Icon = getCategoryIcon(cat.slug || cat.name);
          const isAnyDevice = cat.slug === "any-device";
          const targetUrl = isAnyDevice ? "/sell-any-device" : `/services/${cat.slug}`;
          const catSlug = (cat.slug || "").toLowerCase();

          let catBrands = brands
            .filter((b) => {
              if (b.categories && b.categories.length > 0) {
                return b.categories.some((c: any) => {
                  const s = typeof c === "string" ? c : c.slug || c.name;
                  return (s || "").toLowerCase() === catSlug;
                });
              }
              if (products && products.length > 0) {
                return products.some((p) => {
                  const pBrand = (p.brand || "").toLowerCase();
                  const pCat = (p.category || "").toLowerCase();
                  return (
                    (pBrand === (b.name || "").toLowerCase() ||
                      pBrand === (b.slug || "").toLowerCase()) &&
                    pCat === catSlug
                  );
                });
              }
              return false;
            })
            .slice(0, 4);

          if (catBrands.length === 0 && products && products.length > 0) {
            const uniqueBrandNames = Array.from(
              new Set(
                products
                  .filter((p) => (p.category || "").toLowerCase() === catSlug)
                  .map((p) => p.brand)
                  .filter(Boolean)
              )
            );
            catBrands = uniqueBrandNames.slice(0, 4).map((name) => ({
              id: name.toLowerCase(),
              slug: name.toLowerCase(),
              name,
            }));
          }

          if (
            catBrands.length === 0 &&
            (catSlug.includes("phone") || catSlug.includes("smartphones"))
          ) {
            catBrands = [
              { id: "apple", slug: "apple", name: "Apple" },
              { id: "samsung", slug: "samsung", name: "Samsung" },
              { id: "google", slug: "google", name: "Google" },
              { id: "oneplus", slug: "oneplus", name: "OnePlus" },
            ];
          }

          return (
            <div
              key={cat.id || cat.slug || idx}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-4 hover:border-[#047857] transition"
            >
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#047857] flex items-center justify-center shrink-0">
                <Icon size={20} />
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-[#0f172a]">
                    Sell {cat.name} in {locationName}
                  </h3>
                  <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-[#047857]">
                    Active in {locationName}
                  </span>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">
                  {cat.description ||
                    `Instant online cash valuation and free licensed courier pickup across ${locationName}.`}
                </p>

                {catBrands.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {catBrands.map((b) => (
                      <Link
                        key={b.id || b.slug}
                        href={`/services/${cat.slug}/${b.slug}`}
                        className="px-2.5 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-700 hover:border-[#047857] hover:text-[#047857] transition"
                      >
                        {b.name}
                      </Link>
                    ))}
                  </div>
                )}

                <div className="pt-1">
                  <Link
                    href={targetUrl}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857] hover:underline"
                  >
                    <span>Explore {cat.name} Valuation</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}

        {/* All Services Directory Card */}
        <Link
          href="/services"
          className="bg-[#047857] hover:bg-[#065f46] text-white rounded-2xl p-6 flex items-center justify-center font-bold text-sm transition min-h-[120px]"
        >
          All Services Directory
        </Link>
      </div>
    </section>
  );
}

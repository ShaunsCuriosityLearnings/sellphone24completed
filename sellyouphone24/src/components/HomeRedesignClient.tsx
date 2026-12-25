"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { api } from "@/lib/api";
import { BrandType, CategoryType, ProductType, TestimonialType } from "@/types";
import { pickFirstPopularLaptop, pickFirstPopularSamsungPhone } from "@/components/HeroSection";

function pickFirstPopularIphone(products: ProductType[]): ProductType | null {
  return (
    products.find((p) => {
      const name = (p.name || "").toLowerCase();
      return name.includes("iphone");
    }) || null
  );
}

export default function HomeRedesignClient() {
  const [heroProduct, setHeroProduct] = useState<ProductType | null>(null);
  const [popularProducts, setPopularProducts] = useState<ProductType[]>([]);
  const [livePrices, setLivePrices] = useState<ProductType[]>([]);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [brands, setBrands] = useState<BrandType[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialType[]>([]);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      const [hero, pop, live, cats, brs, testims] = await Promise.all([
        api.getHeroProduct().catch(() => null),
        api.getProducts({ isPopular: true }).catch(() => []),
        api.getProducts({ isLivePrice: true }).catch(() => []),
        api.getCategories().catch(() => []),
        api.getBrands({ featured: true }).catch(() => []),
        api.getTestimonials({ featured: true }).catch(() => []),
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

      if (Array.isArray(live)) {
        const liveFiltered = live.filter((p) => p.isLivePrice);
        setLivePrices(liveFiltered.length > 0 ? liveFiltered : live);
      }
      if (Array.isArray(cats)) setCategories(cats);
      if (Array.isArray(brs) && brs.length > 0) {
        setBrands(brs);
      } else {
        const allBrands = await api.getBrands().catch(() => []);
        if (active && Array.isArray(allBrands)) setBrands(allBrands);
      }
      if (Array.isArray(testims)) setTestimonials(testims);
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const iphoneCardProd = useMemo(() => {
    if (heroProduct && (heroProduct.name || "").toLowerCase().includes("iphone")) {
      return heroProduct;
    }
    return pickFirstPopularIphone(popularProducts);
  }, [heroProduct, popularProducts]);

  const galaxyCardProd = useMemo(
    () => pickFirstPopularSamsungPhone(popularProducts),
    [popularProducts]
  );

  const laptopCardProd = useMemo(
    () => pickFirstPopularLaptop(popularProducts),
    [popularProducts]
  );

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* 1. TRUST NUMBERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <div className="bg-white border border-slate-200/80 rounded-2xl grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-100 py-4 text-center shadow-2xs">
          <div className="px-4 py-2">
            <div className="text-base sm:text-lg font-bold text-slate-950">25,000+</div>
            <div className="text-xs text-slate-500">Phones purchased</div>
          </div>
          <div className="px-4 py-2">
            <div className="text-base sm:text-lg font-bold text-slate-950">Since 2014</div>
            <div className="text-xs text-slate-500">10+ years</div>
          </div>
          <div className="px-4 py-2">
            <div className="text-base sm:text-lg font-bold text-slate-950">Licensed UAE</div>
            <div className="text-xs text-slate-500">Official business</div>
          </div>
          <div className="px-4 py-2">
            <div className="text-base sm:text-lg font-bold text-slate-950">Within 3 hours</div>
            <div className="text-xs text-slate-500">Free doorstep pickup</div>
          </div>
        </div>
      </section>

      {/* 2. THREE COLOUR CARDS (Database Images & Matching basePrice) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {/* Card 1: iPhone (Warm Sand) */}
          <div className="relative overflow-hidden rounded-2xl bg-[#f5dfcb] p-4 lg:p-6 flex items-center justify-between gap-2.5 lg:gap-3 min-h-[156px] lg:min-h-[164px]">
            <div className="space-y-1.5 z-10 min-w-0">
              <h2 className="text-lg md:text-[15px] lg:text-xl font-bold text-slate-950 leading-snug">
                Sell your iPhone
              </h2>
              {iphoneCardProd && typeof iphoneCardProd.basePrice === "number" && iphoneCardProd.basePrice > 0 && (
                <p className="text-xs font-medium text-slate-700 truncate">
                  Get up to AED {iphoneCardProd.basePrice.toLocaleString()}
                </p>
              )}
              <div className="pt-2">
                <Link
                  href="/services/smartphones/apple"
                  className="inline-block px-4 py-1.5 rounded-full bg-white text-slate-950 text-xs font-semibold hover:bg-slate-100 transition shadow-2xs"
                >
                  Sell now
                </Link>
              </div>
            </div>
            {iphoneCardProd?.images?.frontView && (
              <div className="w-20 h-24 md:w-16 md:h-20 lg:w-24 lg:h-28 rounded-xl bg-white p-1.5 lg:p-2 shrink-0 flex items-center justify-center shadow-xs">
                <img
                  src={iphoneCardProd.images.frontView}
                  alt={iphoneCardProd.name}
                  loading="lazy"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
          </div>

          {/* Card 2: Galaxy (Indigo) */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#3730a3] to-[#4f46e5] text-white p-4 lg:p-6 flex items-center justify-between gap-2.5 lg:gap-3 min-h-[156px] lg:min-h-[164px]">
            <div className="space-y-1.5 z-10 min-w-0">
              <h2 className="text-lg md:text-[15px] lg:text-xl font-bold leading-snug">
                Sell your Galaxy
              </h2>
              {galaxyCardProd && typeof galaxyCardProd.basePrice === "number" && galaxyCardProd.basePrice > 0 && (
                <p className="text-xs font-medium text-white/85 truncate">
                  Get up to AED {galaxyCardProd.basePrice.toLocaleString()}
                </p>
              )}
              <div className="pt-2">
                <Link
                  href="/services/smartphones/samsung"
                  className="inline-block px-4 py-1.5 rounded-full bg-white text-slate-950 text-xs font-semibold hover:bg-slate-100 transition shadow-2xs"
                >
                  Sell now
                </Link>
              </div>
            </div>
            {galaxyCardProd?.images?.frontView && (
              <div className="w-20 h-24 md:w-16 md:h-20 lg:w-24 lg:h-28 rounded-xl bg-white p-1.5 lg:p-2 shrink-0 flex items-center justify-center shadow-xs">
                <img
                  src={galaxyCardProd.images.frontView}
                  alt={galaxyCardProd.name}
                  loading="lazy"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
          </div>

          {/* Card 3: Laptop (Sky Blue) */}
          <div className="relative overflow-hidden rounded-2xl bg-[#bae6fd] p-4 lg:p-6 flex items-center justify-between gap-2.5 lg:gap-3 min-h-[156px] lg:min-h-[164px]">
            <div className="space-y-1.5 z-10 min-w-0">
              <h2 className="text-lg md:text-[15px] lg:text-xl font-bold text-slate-950 leading-snug">
                Sell your laptop
              </h2>
              {laptopCardProd && typeof laptopCardProd.basePrice === "number" && laptopCardProd.basePrice > 0 && (
                <p className="text-xs font-medium text-slate-700 truncate">
                  Get up to AED {laptopCardProd.basePrice.toLocaleString()}
                </p>
              )}
              <div className="pt-2">
                <Link
                  href="/services/laptops"
                  className="inline-block px-4 py-1.5 rounded-full bg-white text-slate-950 text-xs font-semibold hover:bg-slate-100 transition shadow-2xs"
                >
                  Sell now
                </Link>
              </div>
            </div>
            {laptopCardProd?.images?.frontView && (
              <div className="w-20 h-24 md:w-16 md:h-20 lg:w-24 lg:h-28 rounded-xl bg-white p-1.5 lg:p-2 shrink-0 flex items-center justify-center shadow-xs">
                <img
                  src={laptopCardProd.images.frontView}
                  alt={laptopCardProd.name}
                  loading="lazy"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. CATEGORIES ("What do you want to sell?") — Database Category Images */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold text-slate-950">
              What do you want to sell?
            </h2>
            <Link
              href="/services"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              View all
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {categories.map((cat) => {
              const href =
                cat.slug === "any-device" ? "/sell-any-device" : `/services/${cat.slug}`;
              return (
                <Link
                  key={cat.id || cat._id || cat.slug}
                  href={href}
                  className="bg-white border border-slate-200/90 hover:border-emerald-500 rounded-xl p-3 flex sm:flex-col items-center justify-start sm:justify-center gap-2.5 text-left sm:text-center transition shadow-2xs"
                >
                  {cat.image && (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="w-10 h-10 object-contain shrink-0"
                    />
                  )}
                  <span className="text-xs font-medium text-slate-800 truncate">
                    {cat.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. THREE STEPS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-slate-950 sm:hidden">
          How it works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-1.5">
            <div className="text-xs font-bold text-emerald-600">1</div>
            <h3 className="text-sm font-bold text-slate-950">Select device</h3>
            <p className="text-xs text-slate-500">
              Choose model, storage, colour and condition.
            </p>
          </div>
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-1.5">
            <div className="text-xs font-bold text-emerald-600">2</div>
            <h3 className="text-sm font-bold text-slate-950">Get quote</h3>
            <p className="text-xs text-slate-500">
              See your price and accept it.
            </p>
          </div>
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-1.5">
            <div className="text-xs font-bold text-emerald-600">3</div>
            <h3 className="text-sm font-bold text-slate-950">Get paid at your door</h3>
            <p className="text-xs text-slate-500">
              We collect the device within 3 hours and pay you.
            </p>
          </div>
        </div>
      </section>

      {/* 5. POPULAR DEVICES (Same query & order as old ProductList, first 6) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-bold text-slate-950">
            Popular devices we buy
          </h2>
          <Link
            href="/products"
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Browse all devices
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
          {popularProducts.slice(0, 8).map((prod) => {
            const pId = prod.id || prod._id;
            return (
              <div
                key={pId}
                className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col h-full shadow-2xs hover:border-slate-300 transition"
              >
                <Link
                  href={`/products/${pId}`}
                  className="w-full h-[130px] sm:h-[170px] lg:h-[200px] bg-white border-b border-slate-100 p-3 sm:p-4 flex items-center justify-center shrink-0"
                >
                  {prod.images?.frontView && (
                    <img
                      src={prod.images.frontView}
                      alt={prod.name}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain"
                    />
                  )}
                </Link>
                <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                  <Link href={`/products/${pId}`} className="block">
                    <h3 className="text-xs sm:text-sm font-semibold text-slate-950 line-clamp-2 leading-snug">
                      {prod.name}
                    </h3>
                  </Link>
                  <div className="mt-auto flex items-end justify-between gap-2 pt-1">
                    <div className="min-w-0">
                      {typeof prod.basePrice === "number" && prod.basePrice > 0 && (
                        <>
                          <div className="text-[11px] text-slate-500 leading-tight">Get up to</div>
                          <div className="text-sm sm:text-base font-bold text-emerald-700 tabular-nums leading-tight mt-0.5">
                            AED {prod.basePrice.toLocaleString()}
                          </div>
                        </>
                      )}
                    </div>
                    <Link
                      href={`/products/${pId}`}
                      className="inline-flex items-center justify-center px-3.5 sm:px-4 py-1.5 rounded-full bg-slate-950 hover:bg-emerald-600 text-white text-xs font-semibold transition shrink-0"
                    >
                      Sell
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. WHY SELL TO SELLPHONECASH? */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-slate-950">
          Why sell to SellPhoneCash?
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {[
            { title: "Instant cash", desc: "Get paid on the spot." },
            { title: "Free doorstep pickup", desc: "Within 3 hours in Dubai." },
            { title: "Best prices", desc: "We beat competitors." },
            { title: "No hidden fees", desc: "100% transparent." },
            { title: "No obligation", desc: "Cancel any time, free." },
            { title: "Data privacy", desc: "100% data wiped." },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white border border-slate-200/90 rounded-xl p-4 space-y-1"
            >
              <h3 className="text-xs sm:text-sm font-bold text-slate-950">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. TODAY'S BUYING PRICES & 8. SHOP BY BRAND (All featured brands + DB logos) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Today's Buying Prices (isLivePrice) */}
          <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-950">
              Today&apos;s buying prices
            </h2>

            {livePrices.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {livePrices.slice(0, 7).map((item) => {
                  const id = item.id || item._id;
                  return (
                    <Link
                      key={id}
                      href={`/products/${id}`}
                      className="py-2.5 flex items-center justify-between gap-3 hover:text-emerald-700 transition"
                    >
                      <span className="text-xs sm:text-sm font-medium text-slate-800 truncate">
                        {item.name}
                        {item.storages?.[0]?.size ? ` ${item.storages[0].size}` : ""}
                      </span>
                      {typeof item.basePrice === "number" && item.basePrice > 0 && (
                        <span className="text-xs sm:text-sm font-bold text-emerald-700 tabular-nums shrink-0">
                          AED {item.basePrice.toLocaleString()}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Select a device above or browse all models for today&apos;s valuation rates.
              </p>
            )}

            <Link
              href="/products"
              className="inline-block text-xs font-semibold text-emerald-700 hover:text-emerald-800 pt-1"
            >
              View all buying prices
            </Link>
          </div>

          {/* Shop by Brand (All featured brands + database logos) */}
          <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-950">
              Shop by brand
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {brands.map((b) => {
                const slug = b.slug || b.name.toLowerCase().replace(/\s+/g, "-");
                const logoSrc = b.frontpageImage || (b.logo && b.logo.length > 4 ? b.logo : null);
                return (
                  <Link
                    key={b.id || b._id || slug}
                    href={slug === "other" ? "/sell-any-device" : `/services?brand=${slug}`}
                    className="bg-slate-50 hover:bg-emerald-50 border border-slate-200/80 hover:border-emerald-300 rounded-xl py-2.5 px-2.5 flex flex-col items-center justify-center gap-1.5 text-center transition"
                  >
                    {logoSrc && (
                      <img
                        src={logoSrc}
                        alt={b.name}
                        loading="lazy"
                        className="h-7 w-12 object-contain"
                      />
                    )}
                    <span className="text-[11px] font-semibold text-slate-800 truncate w-full">
                      {b.frontpageDisplayName || b.name}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 9. PICKUP BANNER ("Need cash today?") — Database Product Images */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#064e3b] to-[#022c22] text-white p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center overflow-hidden">
          <div className="md:col-span-7 space-y-3 text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl font-bold">Need cash today?</h2>
            <p className="text-sm text-white/80">
              Book a free pickup within 3 hours.
            </p>
            <div className="pt-2">
              <Link
                href="/sell-any-device"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-slate-100 text-slate-950 text-xs sm:text-sm font-semibold transition"
              >
                <span>Request pickup</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="md:col-span-5 flex items-center justify-center md:justify-end gap-3">
            {laptopCardProd?.images?.frontView && (
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-white p-3 flex items-center justify-center shadow-lg">
                <img
                  src={laptopCardProd.images.frontView}
                  alt={laptopCardProd.name}
                  loading="lazy"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            {galaxyCardProd?.images?.frontView && (
              <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-2xl bg-white p-3 flex items-center justify-center shadow-lg">
                <img
                  src={galaxyCardProd.images.frontView}
                  alt={galaxyCardProd.name}
                  loading="lazy"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 10. REAL CUSTOMER REVIEWS FROM ADMIN PANEL */}
      {testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold text-slate-950">
              What our customers say
            </h2>
            <Link
              href="/about#testimonials"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              View all reviews
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {testimonials.slice(0, 3).map((t) => (
              <div
                key={t.id || t._id || t.name}
                className="bg-white border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  {typeof t.rating === "number" && (
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: Math.min(5, Math.max(1, t.rating)) }).map((_, i) => (
                        <Star key={i} size={13} fill="currentColor" />
                      ))}
                    </div>
                  )}
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {t.quote}
                  </p>
                </div>
                <div className="text-xs font-semibold text-slate-950">
                  {t.name}
                  {t.location ? (
                    <span className="font-normal text-slate-500"> · {t.location}</span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

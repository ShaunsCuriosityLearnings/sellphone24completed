"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
  Menu,
  X,
  ChevronDown,
  ShoppingBag,
  ArrowRight,
  Grid,
  Sparkles,
  Phone,
  Truck,
  ShieldCheck,
  Smartphone,
  Laptop,
  Tablet,
  Watch,
  Gamepad2,
  Tv,
  PlusCircle,
  Award,
} from "lucide-react";
import { CategoryType, BrandType } from "@/types";
import { api } from "@/lib/api";
import { usePathname } from "next/navigation";
import Image from "next/image";
import useCartStore from "@/app/stores/cartStore";
import useBuyCartStore from "@/app/stores/buyCartStore";

const DEFAULT_BUY_CATEGORIES: CategoryType[] = [
  { id: "smartphones", name: "Smartphones", slug: "smartphones", description: "Smartphones", image: "" },
  { id: "laptops", name: "Laptops", slug: "laptops", description: "Laptops", image: "" },
  { id: "tablets", name: "Tablets", slug: "tablets", description: "Tablets", image: "" },
  { id: "smartwatches", name: "Smartwatches", slug: "smartwatches", description: "Smartwatches", image: "" },
  { id: "games", name: "Gaming & Consoles", slug: "games", description: "Gaming & Consoles", image: "" },
];

const DEFAULT_SELL_CATEGORIES: CategoryType[] = [
  { id: "smartphones", name: "Smartphones", slug: "smartphones", description: "Smartphones", image: "" },
  { id: "laptops", name: "Laptops", slug: "laptops", description: "Laptops", image: "" },
  { id: "tablets", name: "Tablets", slug: "tablets", description: "Tablets", image: "" },
  { id: "smartwatches", name: "Smartwatches", slug: "smartwatches", description: "Smartwatches", image: "" },
  { id: "games", name: "Gaming & Consoles", slug: "games", description: "Gaming & Consoles", image: "" },
  { id: "tvs", name: "TVs", slug: "tvs", description: "TVs", image: "" },
  { id: "any-device", name: "Any Device", slug: "any-device", description: "Any Device", image: "" },
];

const DEFAULT_FALLBACK_BRANDS: BrandType[] = [
  { id: "apple", name: "Apple", slug: "apple", logo: "", categories: ["smartphones", "laptops", "tablets", "smartwatches"] },
  { id: "samsung", name: "Samsung", slug: "samsung", logo: "", categories: ["smartphones", "tablets", "smartwatches", "tvs"] },
  { id: "google", name: "Google", slug: "google", logo: "", categories: ["smartphones", "smartwatches"] },
  { id: "oneplus", name: "OnePlus", slug: "oneplus", logo: "", categories: ["smartphones", "tablets"] },
  { id: "xiaomi", name: "Xiaomi", slug: "xiaomi", logo: "", categories: ["smartphones", "tablets"] },
  { id: "dell", name: "Dell", slug: "dell", logo: "", categories: ["laptops"] },
  { id: "hp", name: "HP", slug: "hp", logo: "", categories: ["laptops"] },
  { id: "lenovo", name: "Lenovo", slug: "lenovo", logo: "", categories: ["laptops", "tablets"] },
  { id: "asus", name: "ASUS", slug: "asus", logo: "", categories: ["laptops", "games"] },
  { id: "sony", name: "Sony", slug: "sony", logo: "", categories: ["games", "tvs"] },
  { id: "nintendo", name: "Nintendo", slug: "nintendo", logo: "", categories: ["games"] },
  { id: "microsoft", name: "Microsoft", slug: "microsoft", logo: "", categories: ["laptops", "tablets", "games"] },
];

const BUY_CATEGORY_ORDER: Record<string, number> = {
  smartphones: 1,
  mobile: 1,
  phones: 1,
  laptops: 2,
  macbooks: 2,
  tablets: 3,
  ipads: 3,
  smartwatches: 4,
  watches: 4,
  games: 5,
  "gaming-consoles": 5,
  gaming: 5,
};

const EXCLUDED_BUY_SLUGS = new Set([
  "tvs",
  "tv",
  "television",
  "any-device",
  "anydevice",
  "any-devices",
  "custom-request",
  "all-services",
]);

const isExcludedFromBuy = (slugOrName: string) => {
  const s = (slugOrName || "").toLowerCase().trim().replace(/\s+/g, "-");
  return EXCLUDED_BUY_SLUGS.has(s) || s.includes("any-device") || s === "tv" || s === "tvs";
};

const getCategoryIcon = (slugOrName: string, className = "text-emerald-700") => {
  const s = (slugOrName || "").toLowerCase();
  if (s.includes("phone") || s.includes("mobile")) return <Smartphone size={14} className={className} />;
  if (s.includes("laptop") || s.includes("macbook")) return <Laptop size={14} className={className} />;
  if (s.includes("tablet") || s.includes("ipad")) return <Tablet size={14} className={className} />;
  if (s.includes("watch")) return <Watch size={14} className={className} />;
  if (s.includes("game") || s.includes("console")) return <Gamepad2 size={14} className={className} />;
  if (s === "tv" || s === "tvs" || s.includes("television")) return <Tv size={14} className={className} />;
  if (s.includes("any")) return <PlusCircle size={14} className={className} />;
  return <Sparkles size={14} className={className} />;
};

const matchBrandToCategory = (brand: BrandType, category: CategoryType): boolean => {
  const catSlug = (category.slug || "").toLowerCase();
  const bSlug = (brand.slug || "").toLowerCase();
  const bName = (brand.name || "").toLowerCase();

  if (brand.categories && Array.isArray(brand.categories) && brand.categories.length > 0) {
    const catAliases =
      catSlug === "smartphones" || catSlug === "mobile"
        ? ["smartphones", "mobile", "phones"]
        : catSlug === "laptops" || catSlug === "macbooks"
        ? ["laptops", "macbooks"]
        : catSlug === "smartwatches" || catSlug === "watches"
        ? ["smartwatches", "watches"]
        : catSlug === "tablets" || catSlug === "ipads"
        ? ["tablets", "ipads"]
        : catSlug === "games" || catSlug.includes("game") || catSlug.includes("console")
        ? ["games", "gaming", "consoles", "gaming & consoles"]
        : [catSlug];

    const isMatch = brand.categories.some((c) => {
      if (typeof c === "string") {
        const lowerC = c.toLowerCase();
        return c === category.id || c === category._id || catAliases.includes(lowerC);
      }
      if (typeof c === "object" && c !== null) {
        const cSlug = (c.slug || "").toLowerCase();
        const cId = c.id || c._id;
        const cName = (c.name || "").toLowerCase();
        return (
          catAliases.includes(cSlug) ||
          catAliases.includes(cName) ||
          (cId && (cId === category.id || cId === category._id || String(cId) === String(category.id)))
        );
      }
      return false;
    });

    if (isMatch) return true;
  }

  if (catSlug === "smartphones" || catSlug === "mobile")
    return (
      ["apple", "samsung", "google", "oneplus", "xiaomi", "huawei", "oppo", "vivo"].includes(bName) ||
      ["apple", "samsung", "google", "oneplus", "xiaomi", "huawei", "oppo", "vivo"].includes(bSlug)
    );
  if (catSlug === "laptops" || catSlug === "macbooks")
    return (
      ["apple", "dell", "hp", "asus", "lenovo", "microsoft", "razer", "acer", "msi"].includes(bName) ||
      ["apple", "dell", "hp", "asus", "lenovo", "microsoft", "razer", "acer", "msi"].includes(bSlug)
    );
  if (catSlug === "tablets" || catSlug === "ipads")
    return (
      ["apple", "samsung", "oneplus", "lenovo", "microsoft", "xiaomi"].includes(bName) ||
      ["apple", "samsung", "oneplus", "lenovo", "microsoft", "xiaomi"].includes(bSlug)
    );
  if (catSlug === "smartwatches" || catSlug === "watches")
    return (
      ["apple", "samsung", "google", "garmin", "huawei"].includes(bName) ||
      ["apple", "samsung", "google", "garmin", "huawei"].includes(bSlug)
    );
  if (catSlug === "games" || catSlug.includes("game") || catSlug.includes("console"))
    return (
      ["sony", "microsoft", "nintendo", "valve", "asus", "lenovo", "meta", "msi"].includes(bName) ||
      ["sony", "microsoft", "nintendo", "valve", "asus", "lenovo", "meta", "msi"].includes(bSlug)
    );
  if (catSlug === "tvs")
    return (
      ["samsung", "lg", "sony", "tcl"].includes(bName) ||
      ["samsung", "lg", "sony", "tcl"].includes(bSlug)
    );

  return false;
};

const isImageLogo = (logo?: string) =>
  Boolean(logo && (logo.startsWith("/") || logo.startsWith("http")));

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const pathname = usePathname();
  const isBuyPhones = pathname.startsWith("/buy-phones");
  const isSellActive =
    pathname === "/" ||
    pathname.startsWith("/sell") ||
    pathname.startsWith("/services") ||
    pathname.startsWith("/products");

  const [sellCategoriesList, setSellCategoriesList] = useState<CategoryType[]>(DEFAULT_SELL_CATEGORIES);
  const [sellBrandsList, setSellBrandsList] = useState<BrandType[]>(DEFAULT_FALLBACK_BRANDS);
  const [buyCategoriesList, setBuyCategoriesList] = useState<CategoryType[]>(DEFAULT_BUY_CATEGORIES);
  const [buyBrandsList, setBuyBrandsList] = useState<BrandType[]>(DEFAULT_FALLBACK_BRANDS);

  const cart = useCartStore((state) => state.cart);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const buyCart = useBuyCartStore((state) => state.cart);
  const buyCartCount = buyCart.reduce((acc, item) => acc + (item.quantity || 1), 0);

  useEffect(() => {
    api
      .getCategories()
      .then((data) => {
        if (data && data.length > 0) {
          const seenNames = new Set<string>();
          const filtered = data.filter((cat) => {
            const normName = cat.name.toLowerCase() === "mobile" ? "smartphones" : cat.name.toLowerCase();
            if (seenNames.has(normName)) return false;
            seenNames.add(normName);
            return true;
          });
          if (filtered.length > 0) {
            setSellCategoriesList(filtered);
          }
        }
      })
      .catch(() => {});

    api
      .getBrands()
      .then((fetchedBrands) => {
        if (fetchedBrands && fetchedBrands.length > 0) {
          setSellBrandsList(fetchedBrands);
        }
      })
      .catch(() => {});

    api
      .getBuyCategories()
      .then((data) => {
        if (data && data.length > 0) {
          const validBuy = data.filter((cat) => !isExcludedFromBuy(cat.slug || cat.name));
          if (validBuy.length > 0) {
            const sorted = [...validBuy].sort((a, b) => {
              const orderA = BUY_CATEGORY_ORDER[a.slug?.toLowerCase()] ?? 99;
              const orderB = BUY_CATEGORY_ORDER[b.slug?.toLowerCase()] ?? 99;
              return orderA - orderB;
            });
            setBuyCategoriesList(sorted);
          }
        }
      })
      .catch(() => {});

    api
      .getBuyBrands()
      .then((fetchedBrands) => {
        if (fetchedBrands && fetchedBrands.length > 0) {
          setBuyBrandsList(fetchedBrands);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setActiveDropdown(null);
  }, [pathname]);

  // Collapse desktop header to one thin sticky bar after scrolling
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled((prev) => (prev ? y > 40 : y > 80));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on Escape key or outside click/tap
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, []);

  const activeCategoryDropdown = (() => {
    if (!activeDropdown) return null;
    if (isBuyPhones && activeDropdown.startsWith("buy-")) {
      const slug = activeDropdown.slice(4);
      const cat = buyCategoriesList.find((c) => c.slug === slug);
      if (!cat) return null;
      const catBrands = buyBrandsList.filter((b) => matchBrandToCategory(b, cat));
      const displayBrands = catBrands.length > 0 ? catBrands.slice(0, 8) : buyBrandsList.slice(0, 8);
      return { mode: "buy" as const, cat, displayBrands };
    }
    if (!isBuyPhones && activeDropdown.startsWith("sell-")) {
      const slug = activeDropdown.slice(5);
      const cat = sellCategoriesList.find((c) => c.slug === slug);
      if (!cat) return null;
      const catBrands = sellBrandsList.filter((b) => matchBrandToCategory(b, cat));
      const displayBrands = catBrands.length > 0 ? catBrands.slice(0, 8) : sellBrandsList.slice(0, 8);
      return { mode: "sell" as const, cat, displayBrands };
    }
    return null;
  })();

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 bg-white border-b border-slate-200/90 shadow-xs max-w-full overflow-x-clip"
    >
      {/* 1. TOP ANNOUNCEMENT STRIP (Hidden on desktop when scrolled) */}
      <div
        className={`bg-[#051812] text-white text-[11px] font-medium px-3 sm:px-6 transition-all ${
          scrolled ? "lg:hidden py-1.5" : "py-2"
        }`}
      >
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-2">
          <div className="flex items-center gap-4 truncate">
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold whitespace-nowrap">
              <Award size={12} className="shrink-0" />
              <span>UAE #1 Buyback</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-300 truncate">
              <Truck size={12} className="text-emerald-400 shrink-0" />
              <span>Free Pickup Across Dubai</span>
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="tel:0555549817"
              className="inline-flex items-center gap-1.5 text-white hover:text-emerald-400 font-bold transition-colors"
            >
              <Phone size={11} className="text-emerald-400" />
              <span>0555549817</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. SCROLLED COMPACT THIN BAR (Desktop lg+ only when scrolled) */}
      {scrolled && (
        <div className="hidden lg:block bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex items-center justify-between h-[60px] gap-4">
              {/* Logo */}
              <Link href="/" className="flex items-center gap-2 group shrink-0">
                <div className="w-8 h-8 rounded-lg bg-[#047857] flex items-center justify-center font-extrabold text-base text-white shadow-xs group-hover:scale-105 transition-transform">
                  S
                </div>
                <span className="font-extrabold text-lg tracking-tight text-slate-950">
                  SellPhone<span className="text-[#047857]">Cash</span>
                </span>
              </Link>

              {/* Inline Categories */}
              <nav aria-label="Scrolled categories" className="flex items-center gap-1 h-full overflow-x-auto [scrollbar-width:none]">
                {(isBuyPhones ? buyCategoriesList : sellCategoriesList).map((category) => {
                  const keyPrefix = isBuyPhones ? "buy-" : "sell-";
                  const dropdownKey = `${keyPrefix}${category.slug}`;
                  const isOpen = activeDropdown === dropdownKey;
                  const href = isBuyPhones
                    ? `/buy-phones?category=${category.slug}`
                    : category.slug === "any-device"
                    ? "/sell-any-device"
                    : `/services/${category.slug}`;
                  return (
                    <div
                      key={category.id || category.slug}
                      className="relative h-full flex items-center"
                      onMouseEnter={() => setActiveDropdown(dropdownKey)}
                      onMouseLeave={() => setActiveDropdown(null)}
                    >
                      <Link
                        href={href}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                          isOpen
                            ? "text-[#047857] bg-emerald-50"
                            : "text-slate-700 hover:text-slate-950 hover:bg-slate-50"
                        }`}
                      >
                        {category.name}
                      </Link>
                    </div>
                  );
                })}
              </nav>

              {/* Right Actions */}
              <div className="flex items-center gap-3 shrink-0">
                {buyCartCount > 0 && (
                  <Link
                    href="/buy-phones/cart"
                    className="relative px-2.5 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition inline-flex items-center gap-1.5 font-bold text-xs"
                    title="View Buy Phones Store Cart"
                  >
                    <ShoppingBag size={13} className="text-emerald-400" />
                    <span className="bg-emerald-500 text-slate-950 rounded-full w-4 h-4 flex items-center justify-center text-[10px]">
                      {buyCartCount}
                    </span>
                  </Link>
                )}

                {cartCount > 0 && (
                  <Link
                    href="/cart"
                    className="relative px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition inline-flex items-center gap-1.5 font-bold text-xs"
                  >
                    <ShoppingBag size={13} />
                    <span className="bg-emerald-600 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px]">
                      {cartCount}
                    </span>
                  </Link>
                )}

                <Link
                  href={isBuyPhones ? "/" : "/buy-phones"}
                  className="text-xs font-bold text-[#047857] hover:text-[#065f46] whitespace-nowrap transition-colors"
                >
                  {isBuyPhones ? "Sell Device" : "Buy Phones"}
                </Link>

                <Link
                  href="/services"
                  className="inline-flex items-center justify-center bg-[#047857] hover:bg-[#065f46] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors whitespace-nowrap"
                >
                  Instant Quote
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN HEADER ROW (Normal top-of-page on Desktop, always visible on Mobile/Tablet) */}
      <div className={scrolled ? "lg:hidden" : ""}>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Logo & Brand */}
            <Link href="/" className="flex items-center gap-2 group shrink-0 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#047857] flex items-center justify-center font-extrabold text-lg sm:text-xl text-white shadow-sm group-hover:scale-105 transition-transform duration-300 shrink-0">
                S
              </div>
              <span className="font-extrabold text-base sm:text-2xl tracking-tight text-slate-950 truncate">
                SellPhone<span className="text-[#047857]">Cash</span>
              </span>
            </Link>

            {/* Center Segmented Switch: Sell Device / Buy Phones (Desktop) */}
            <div className="hidden lg:flex items-center bg-slate-100 p-1 rounded-full border border-slate-200/70">
              <Link
                href="/"
                className={`px-5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  isSellActive
                    ? "bg-slate-950 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                Sell Device
              </Link>
              <Link
                href="/buy-phones"
                className={`px-5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  isBuyPhones
                    ? "bg-slate-950 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                Buy Phones
              </Link>
            </div>

            {/* Right Header Actions */}
            <div className="flex items-center gap-2 sm:gap-4">
              <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-5 text-xs sm:text-sm font-semibold text-slate-700">
                <Link
                  href="/blogs"
                  className={`hover:text-[#047857] transition-colors ${
                    pathname.startsWith("/blogs") ? "text-[#047857]" : ""
                  }`}
                >
                  Blogs
                </Link>
                <Link
                  href="/about"
                  className={`hover:text-[#047857] transition-colors ${
                    pathname === "/about" ? "text-[#047857]" : ""
                  }`}
                >
                  About Us
                </Link>
                <Link
                  href="/contact"
                  className={`hover:text-[#047857] transition-colors ${
                    pathname === "/contact" ? "text-[#047857]" : ""
                  }`}
                >
                  Contact
                </Link>
              </nav>

              {/* Buy Phones Store Cart Pill */}
              {buyCartCount > 0 && (
                <Link
                  href="/buy-phones/cart"
                  className="relative px-2.5 py-1.5 rounded-xl bg-slate-950 text-white hover:bg-slate-800 transition flex items-center gap-1.5 font-bold text-xs shrink-0 shadow-xs"
                  title="View Buy Phones Store Cart"
                >
                  <ShoppingBag size={14} className="text-emerald-400" />
                  <span className="hidden sm:inline">Store Cart</span>
                  <span className="bg-emerald-500 text-slate-950 font-black rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center text-[10px]">
                    {buyCartCount}
                  </span>
                </Link>
              )}

              {/* Sell List Cart Pill */}
              {cartCount > 0 && (
                <Link
                  href="/cart"
                  className="relative px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition flex items-center gap-1.5 font-bold text-xs border border-emerald-200/70 shrink-0"
                >
                  <ShoppingBag size={15} />
                  <span className="hidden sm:inline">Sell List</span>
                  <span className="bg-[#047857] text-white rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center text-[10px]">
                    {cartCount}
                  </span>
                </Link>
              )}

              {/* Desktop Instant Quote CTA Button */}
              <Link
                href="/services"
                className="hidden lg:inline-flex items-center justify-center bg-[#047857] hover:bg-[#065f46] text-white px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-colors shrink-0 cursor-pointer"
              >
                Instant Quote
              </Link>

              {/* Mobile Call Icon Button */}
              <a
                href="tel:0555549817"
                aria-label="Call 0555549817"
                className="lg:hidden w-10 h-10 rounded-xl border border-slate-200 bg-white text-[#047857] hover:bg-emerald-50 flex items-center justify-center transition-colors shrink-0"
              >
                <Phone size={18} />
              </a>

              {/* MOBILE MENU TOGGLE */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="w-10 h-10 rounded-xl bg-slate-950 text-white hover:bg-[#047857] lg:hidden transition flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Toggle Navigation Menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
              </button>
            </div>
          </div>
        </div>

        {/* 4. DESKTOP CATEGORY BAR (WHITE) */}
        <div className="hidden lg:block bg-white border-t border-slate-100 relative z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-12 text-xs font-semibold">
              {isBuyPhones ? (
                <>
                  {/* Left: All Certified Tech */}
                  <div className="flex items-center shrink-0">
                    <Link
                      href="/buy-phones"
                      className={`inline-flex items-center gap-1.5 py-3 border-b-2 transition-colors whitespace-nowrap ${
                        pathname === "/buy-phones"
                          ? "border-[#047857] text-slate-950 font-bold"
                          : "border-transparent text-slate-600 hover:text-slate-950"
                      }`}
                    >
                      <Grid size={14} className="text-[#047857]" />
                      <span>All Certified Tech</span>
                    </Link>
                  </div>

                  {/* Center: Buy Categories */}
                  <div className="flex items-center gap-1 xl:gap-2 h-full">
                    {buyCategoriesList.map((category) => {
                      const catBrands = buyBrandsList.filter((b) => matchBrandToCategory(b, category));
                      const hasBrands = (catBrands.length > 0 ? catBrands : buyBrandsList).length > 0;
                      const dropdownKey = `buy-${category.slug}`;
                      const isOpen = activeDropdown === dropdownKey;

                      return (
                        <div
                          key={category.id || category.slug}
                          className="relative h-full flex items-center"
                          onMouseEnter={() => setActiveDropdown(dropdownKey)}
                          onMouseLeave={() => setActiveDropdown(null)}
                        >
                          <Link
                            href={`/buy-phones?category=${category.slug}`}
                            className={`px-2.5 py-3 border-b-2 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                              isOpen || pathname.includes(category.slug)
                                ? "border-[#047857] text-slate-950 font-bold"
                                : "border-transparent text-slate-700 hover:text-slate-950"
                            }`}
                          >
                            {getCategoryIcon(category.slug || category.name, "text-[#047857]")}
                            <span>{category.name}</span>
                          </Link>
                          {hasBrands && (
                            <button
                              type="button"
                              aria-label={`Toggle ${category.name} brands`}
                              aria-expanded={isOpen}
                              onClick={(e) =>
                                setActiveDropdown((prev) =>
                                  e.detail === 0 && prev === dropdownKey ? null : dropdownKey
                                )
                              }
                              className="p-1 text-slate-400 hover:text-[#047857] cursor-pointer"
                            >
                              <ChevronDown
                                size={12}
                                className={`transition-transform ${isOpen ? "rotate-180 text-[#047857]" : ""}`}
                              />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Right: 12M Store Warranty & Sell Phone for Cash */}
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden xl:inline-flex items-center gap-1 text-[#047857] text-[11px] font-bold">
                      <ShieldCheck size={13} />
                      <span>12M Store Warranty</span>
                    </span>
                    <Link
                      href="/services"
                      className="px-3 py-1.5 rounded-lg bg-white text-slate-800 hover:bg-slate-50 border border-slate-200 text-[11px] font-bold transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>Sell Phone for Cash</span>
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  {/* Left: All Sell Services */}
                  <div className="flex items-center shrink-0">
                    <Link
                      href="/services"
                      className={`inline-flex items-center gap-1.5 py-3 border-b-2 transition-colors whitespace-nowrap ${
                        pathname === "/services"
                          ? "border-[#047857] text-slate-950 font-bold"
                          : "border-transparent text-slate-700 hover:text-slate-950"
                      }`}
                    >
                      <Grid size={14} className="text-[#047857]" />
                      <span>All Sell Services</span>
                    </Link>
                  </div>

                  {/* Center: Sell Categories */}
                  <div className="flex items-center gap-1 xl:gap-2 h-full">
                    {sellCategoriesList.map((category) => {
                      const catBrands = sellBrandsList.filter((b) => matchBrandToCategory(b, category));
                      const hasBrands = (catBrands.length > 0 ? catBrands : sellBrandsList).length > 0;
                      const dropdownKey = `sell-${category.slug}`;
                      const isOpen = activeDropdown === dropdownKey;
                      const href =
                        category.slug === "any-device"
                          ? "/sell-any-device"
                          : `/services/${category.slug}`;

                      return (
                        <div
                          key={category.id || category.slug}
                          className="relative h-full flex items-center"
                          onMouseEnter={() => setActiveDropdown(dropdownKey)}
                          onMouseLeave={() => setActiveDropdown(null)}
                        >
                          <Link
                            href={href}
                            className={`px-2 py-3 border-b-2 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                              isOpen || pathname.includes(`/services/${category.slug}`)
                                ? "border-[#047857] text-slate-950 font-bold"
                                : "border-transparent text-slate-700 hover:text-slate-950"
                            }`}
                          >
                            {getCategoryIcon(category.slug || category.name, "text-slate-500")}
                            <span>{category.name}</span>
                          </Link>
                          {hasBrands && (
                            <button
                              type="button"
                              aria-label={`Toggle ${category.name} brands`}
                              aria-expanded={isOpen}
                              onClick={(e) =>
                                setActiveDropdown((prev) =>
                                  e.detail === 0 && prev === dropdownKey ? null : dropdownKey
                                )
                              }
                              className="p-0.5 text-slate-400 hover:text-[#047857] cursor-pointer"
                            >
                              <ChevronDown
                                size={12}
                                className={`transition-transform ${isOpen ? "rotate-180 text-[#047857]" : ""}`}
                              />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Right: Instant UAE Cash Valuation */}
                  <div className="hidden xl:flex items-center shrink-0">
                    <Link
                      href="/services"
                      className="inline-flex items-center gap-1 text-[#047857] hover:text-[#065f46] text-[11px] font-bold whitespace-nowrap transition-colors"
                    >
                      <span>Instant UAE Cash Valuation</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 5. DESKTOP MEGA-DROPDOWN PANEL (Works in both Normal and Scrolled modes) */}
      {activeCategoryDropdown && (
        <div
          className="hidden lg:block absolute top-full left-0 w-full z-50"
          onMouseEnter={() =>
            setActiveDropdown(
              `${activeCategoryDropdown.mode}-${activeCategoryDropdown.cat.slug}`
            )
          }
          onMouseLeave={() => setActiveDropdown(null)}
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-1">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 grid grid-cols-12 gap-6">
              {/* Left: Brand Cards Grid */}
              <div className="col-span-8 space-y-3">
                <div className="text-xs font-medium text-slate-500">
                  {activeCategoryDropdown.mode === "buy"
                    ? `Certified ${activeCategoryDropdown.cat.name} brands`
                    : `Choose your ${activeCategoryDropdown.cat.name.toLowerCase()} brand`}
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  {activeCategoryDropdown.displayBrands.map((brand) => {
                    const href =
                      activeCategoryDropdown.mode === "buy"
                        ? `/buy-phones/brand/${brand.slug}?category=${activeCategoryDropdown.cat.slug}`
                        : `/services/${activeCategoryDropdown.cat.slug}?brand=${brand.slug}`;

                    return (
                      <Link
                        key={brand.id || brand._id || brand.name}
                        href={href}
                        onClick={() => setActiveDropdown(null)}
                        className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200/80 bg-white hover:border-[#047857] hover:bg-emerald-50/40 transition-colors group"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {isImageLogo(brand.logo) && (
                            <div className="relative w-4 h-4 shrink-0">
                              <Image
                                src={brand.logo || ""}
                                alt={brand.name}
                                fill
                                className="object-contain"
                              />
                            </div>
                          )}
                          <span className="text-xs font-semibold text-slate-900 group-hover:text-[#047857] truncate">
                            {brand.name}
                          </span>
                        </div>
                        <ArrowRight
                          size={12}
                          className="text-slate-400 group-hover:text-[#047857] shrink-0"
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Right: Dark Green Feature Card */}
              <div className="col-span-4 bg-[#052e22] text-white rounded-xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-base font-bold">
                    {activeCategoryDropdown.mode === "buy"
                      ? `Shop certified ${activeCategoryDropdown.cat.name.toLowerCase()}`
                      : `Sell your ${activeCategoryDropdown.cat.name.toLowerCase()}`}
                  </div>
                  <p className="text-xs text-emerald-100/80 leading-relaxed">
                    {activeCategoryDropdown.mode === "buy"
                      ? "Individually inspected units with 12M store warranty."
                      : "Free doorstep pickup. Paid on the spot."}
                  </p>
                </div>

                <Link
                  href={
                    activeCategoryDropdown.mode === "buy"
                      ? `/buy-phones?category=${activeCategoryDropdown.cat.slug}`
                      : activeCategoryDropdown.cat.slug === "any-device"
                      ? "/sell-any-device"
                      : `/services/${activeCategoryDropdown.cat.slug}`
                  }
                  onClick={() => setActiveDropdown(null)}
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold transition-colors text-center"
                >
                  {activeCategoryDropdown.mode === "buy"
                    ? `View all ${activeCategoryDropdown.cat.name.toLowerCase()}`
                    : `View all ${activeCategoryDropdown.cat.name.toLowerCase()}`}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. MOBILE HORIZONTAL SWIPE CATEGORY STRIP */}
      {!mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-3 py-2">
          <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {(isBuyPhones ? buyCategoriesList : sellCategoriesList).map((category) => {
              const href = isBuyPhones
                ? `/buy-phones?category=${category.slug}`
                : category.slug === "any-device"
                ? "/sell-any-device"
                : `/services/${category.slug}`;
              const isActive = isBuyPhones
                ? pathname.includes(category.slug)
                : pathname.includes(`/services/${category.slug}`);
              return (
                <Link
                  key={category.id || category.slug}
                  href={href}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors shrink-0 ${
                    isActive
                      ? "bg-[#047857] text-white border-[#047857]"
                      : "bg-white text-slate-800 border-slate-200 hover:border-[#047857]"
                  }`}
                >
                  {getCategoryIcon(
                    category.slug || category.name,
                    isActive ? "text-white" : "text-[#047857]"
                  )}
                  <span>{category.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. MOBILE DRAWER NAVIGATION */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-5 space-y-5 shadow-2xl absolute top-full left-0 w-full z-50 max-h-[82vh] overflow-y-auto">
          {/* Segmented Switch */}
          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-full border border-slate-200/70">
            <Link
              href="/"
              className={`py-2 rounded-full text-xs font-bold text-center transition-all ${
                isSellActive ? "bg-slate-950 text-white shadow-xs" : "text-slate-700"
              }`}
            >
              Sell Device
            </Link>
            <Link
              href="/buy-phones"
              className={`py-2 rounded-full text-xs font-bold text-center transition-all ${
                isBuyPhones ? "bg-slate-950 text-white shadow-xs" : "text-slate-700"
              }`}
            >
              Buy Phones
            </Link>
          </div>

          {/* Active Cart Pills if present */}
          {(buyCartCount > 0 || cartCount > 0) && (
            <div className="flex flex-wrap gap-2">
              {buyCartCount > 0 && (
                <Link
                  href="/buy-phones/cart"
                  className="flex-1 bg-slate-950 text-white font-bold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag size={14} className="text-emerald-400" />
                  <span>Store Cart ({buyCartCount})</span>
                </Link>
              )}
              {cartCount > 0 && (
                <Link
                  href="/cart"
                  className="flex-1 bg-emerald-50 text-[#047857] border border-emerald-200 font-bold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag size={14} />
                  <span>Sell List ({cartCount})</span>
                </Link>
              )}
            </div>
          )}

          {/* 2-Column Categories Grid */}
          {isBuyPhones ? (
            <div className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Buy Certified Tech
              </div>
              <div className="grid grid-cols-2 gap-2">
                {buyCategoriesList.map((category) => (
                  <Link
                    key={category.id || category.slug}
                    href={`/buy-phones?category=${category.slug}`}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200/80 bg-white hover:border-[#047857] text-xs font-semibold text-slate-800"
                  >
                    {getCategoryIcon(category.slug || category.name, "text-[#047857]")}
                    <span className="truncate">{category.name}</span>
                  </Link>
                ))}
                <Link
                  href="/buy-phones"
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200/80 bg-white hover:border-[#047857] text-xs font-semibold text-slate-800"
                >
                  <Grid size={14} className="text-[#047857]" />
                  <span className="truncate">All Certified Tech</span>
                </Link>
              </div>

              {/* Existing Buy Phones Quick Filters */}
              <div className="pt-1 space-y-1 border-t border-slate-100">
                <Link
                  href="/buy-phones?condition=Pristine"
                  className="flex items-center justify-between py-2 text-xs font-semibold text-slate-700 hover:text-[#047857]"
                >
                  <span>Pristine (Like New) Handsets</span>
                  <ArrowRight size={13} className="text-slate-400" />
                </Link>
                <Link
                  href="/buy-phones?budget=under-1500"
                  className="flex items-center justify-between py-2 text-xs font-semibold text-slate-700 hover:text-[#047857]"
                >
                  <span>Handsets Under AED 1,500</span>
                  <ArrowRight size={13} className="text-slate-400" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Sell Devices
              </div>
              <div className="grid grid-cols-2 gap-2">
                {sellCategoriesList.map((category) => (
                  <Link
                    key={category.id || category.slug}
                    href={
                      category.slug === "any-device"
                        ? "/sell-any-device"
                        : `/services/${category.slug}`
                    }
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200/80 bg-white hover:border-[#047857] text-xs font-semibold text-slate-800"
                  >
                    {getCategoryIcon(category.slug || category.name, "text-[#047857]")}
                    <span className="truncate">{category.name}</span>
                  </Link>
                ))}
                <Link
                  href="/services"
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200/80 bg-white hover:border-[#047857] text-xs font-semibold text-slate-800"
                >
                  <Grid size={14} className="text-[#047857]" />
                  <span className="truncate">All Services</span>
                </Link>
              </div>
            </div>
          )}

          {/* Blogs, About Us, Contact */}
          <div className="divide-y divide-slate-100 border-t border-slate-100">
            <Link
              href="/blogs"
              className="flex items-center justify-between py-3 text-sm font-semibold text-slate-900 hover:text-[#047857]"
            >
              <span>Blogs</span>
              <ArrowRight size={14} className="text-slate-400" />
            </Link>
            <Link
              href="/about"
              className="flex items-center justify-between py-3 text-sm font-semibold text-slate-900 hover:text-[#047857]"
            >
              <span>About Us</span>
              <ArrowRight size={14} className="text-slate-400" />
            </Link>
            <Link
              href="/contact"
              className="flex items-center justify-between py-3 text-sm font-semibold text-slate-900 hover:text-[#047857]"
            >
              <span>Contact</span>
              <ArrowRight size={14} className="text-slate-400" />
            </Link>
          </div>

          {/* Instant Quote CTA */}
          <Link
            href="/services"
            className="w-full inline-flex items-center justify-center bg-[#047857] hover:bg-[#065f46] text-white py-3.5 rounded-xl text-sm font-bold transition-colors shadow-xs"
          >
            Instant Quote
          </Link>
        </div>
      )}
    </header>
  );
};

export default Navbar;

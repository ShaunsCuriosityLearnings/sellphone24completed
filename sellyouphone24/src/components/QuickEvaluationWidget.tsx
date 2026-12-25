"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, ChevronDown, Zap } from "lucide-react";
import { api } from "@/lib/api";
import { CategoryType, BrandType, ProductType } from "@/types";

import { analytics } from "@/lib/analytics";
import { pushDataLayer } from "@/lib/gtm";

export default function QuickEvaluationWidget({ variant = "default" }: { variant?: "default" | "service" | "hub" }) {
  const router = useRouter();

  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [brands, setBrands] = useState<BrandType[]>([]);
  const [products, setProducts] = useState<ProductType[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedBrand, setSelectedBrand] = useState<string>("");
  const [selectedProduct, setSelectedProduct] = useState<string>("");

  const [filteredBrands, setFilteredBrands] = useState<BrandType[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<ProductType[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [catRes, brandRes, prodRes] = await Promise.all([
          api.getCategories(),
          api.getBrands(),
          api.getProducts(),
        ]);
        setCategories(catRes);
        setBrands(brandRes);
        setProducts(prodRes);
      } catch (err) {
        console.error("Failed loading search data:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Filter brands when category changes
  useEffect(() => {
    if (!selectedCategory) {
      setFilteredBrands(brands);
    } else {
      analytics.track("category_selected", "behaviour", { category: selectedCategory });
      pushDataLayer({
        event: "valuation_started",
        device_category: selectedCategory,
        location: "hero_calculator",
      });
      const catObj = categories.find(c => c.slug === selectedCategory || c.id === selectedCategory);
      if (catObj) {
        const matchingBrands = brands.filter(b => {
          if (!b.categories || b.categories.length === 0) return true;
          return b.categories.some((c: any) => 
            (typeof c === "string" && (c === catObj.id || c === catObj._id)) ||
            (typeof c === "object" && (c._id === catObj.id || c._id === catObj._id))
          );
        });
        setFilteredBrands(matchingBrands.length > 0 ? matchingBrands : brands);
      } else {
        setFilteredBrands(brands);
      }
    }
    setSelectedBrand("");
    setSelectedProduct("");
  }, [selectedCategory, categories, brands]);

  // Filter products when category or brand changes
  useEffect(() => {
    let prods = products;
    if (selectedCategory) {
      prods = prods.filter(p => p.category?.toLowerCase() === selectedCategory.toLowerCase());
    }
    if (selectedBrand) {
      analytics.track("brand_selected", "behaviour", { brand: selectedBrand, category: selectedCategory });
      const bObj = brands.find(b => b.slug === selectedBrand || b.name.toLowerCase() === selectedBrand.toLowerCase());
      if (bObj) {
        prods = prods.filter(p => {
          if (typeof p.brand === "string") {
            return p.brand.toLowerCase() === bObj.name.toLowerCase() || p.brand === bObj.id || p.brand === bObj._id;
          } else if (p.brand && typeof p.brand === "object") {
            if (variant === "hub") {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xl">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-[#047857]">
            <Zap size={16} />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#047857]">
              Instant Price Engine
            </div>
            <h2 className="font-bold text-[#0f172a] text-sm sm:text-base">
              Calculate Your Device Value in Seconds
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 items-end">
          <div className="col-span-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              1. Category
            </label>
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#0f172a] focus:outline-none focus:border-[#047857] focus:bg-white transition cursor-pointer pr-8"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id || cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="col-span-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              2. Brand
            </label>
            <div className="relative">
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#0f172a] focus:outline-none focus:border-[#047857] focus:bg-white transition cursor-pointer pr-8"
              >
                <option value="">All Brands</option>
                {filteredBrands.map((b) => (
                  <option key={b.id || b.slug} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="col-span-2 md:col-span-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              3. Model
            </label>
            <div className="relative">
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#0f172a] focus:outline-none focus:border-[#047857] focus:bg-white transition cursor-pointer pr-8"
              >
                <option value="">Select Exact Model</option>
                {filteredProducts.map((p) => (
                  <option key={p.id || p._id} value={p.id || p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="col-span-2 md:col-span-1">
            <button
              type="button"
              onClick={handleGetEvaluation}
              className="w-full bg-[#047857] hover:bg-[#065f46] text-white font-semibold py-2.5 px-5 rounded-xl transition flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
            >
              <Search size={15} />
              <span>Get Evaluation</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "service") {
    return (
      <div className="bg-[#052e22] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 space-y-5">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <h2 className="text-lg sm:text-2xl font-bold text-white">
            Calculate Your Device Value in 10 Seconds
          </h2>
          <p className="text-xs text-white/75">
            Choose your device brand and model to see your live guaranteed buyout quote.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 items-end">
          {/* 1. Category (Side by side with Brand on mobile) */}
          <div className="col-span-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-white/70 mb-1.5">
              1. Select Category
            </label>
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full appearance-none bg-white text-[#0f172a] rounded-xl px-3 py-3 text-xs sm:text-sm font-semibold focus:outline-none cursor-pointer pr-8"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id || cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* 2. Brand (Side by side with Category on mobile) */}
          <div className="col-span-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-white/70 mb-1.5">
              2. Select Brand
            </label>
            <div className="relative">
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full appearance-none bg-white text-[#0f172a] rounded-xl px-3 py-3 text-xs sm:text-sm font-semibold focus:outline-none cursor-pointer pr-8"
              >
                <option value="">All Brands</option>
                {filteredBrands.map((b) => (
                  <option key={b.id || b.slug} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* 3. Model */}
          <div className="col-span-2 md:col-span-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-white/70 mb-1.5">
              3. Select Model
            </label>
            <div className="relative">
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full appearance-none bg-white text-[#0f172a] rounded-xl px-3 py-3 text-xs sm:text-sm font-semibold focus:outline-none cursor-pointer pr-8"
              >
                <option value="">Select Exact Model</option>
                {filteredProducts.map((p) => (
                  <option key={p.id || p._id} value={p.id || p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* 4. Submit */}
          <div className="col-span-2 md:col-span-1">
            <button
              type="button"
              onClick={handleGetEvaluation}
              className="w-full bg-[#047857] hover:bg-[#065f46] text-white font-semibold py-3 px-5 rounded-xl transition flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
            >
              <Search size={15} />
              <span>Get Evaluation</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (p.brand as any).name?.toLowerCase() === bObj.name.toLowerCase();
          }
          return true;
        });
      }
    }
    setFilteredProducts(prods);
  }, [selectedCategory, selectedBrand, products, brands]);

  const handleGetEvaluation = () => {
    analytics.track("valuation_started", "valuation", {
      category: selectedCategory,
      brand: selectedBrand,
      productId: selectedProduct,
    });
    pushDataLayer({
      event: "valuation_searched",
      device_category: selectedCategory || "all",
      device_brand: selectedBrand || "all",
      selected_product_id: selectedProduct || "",
      location: "hero_calculator",
    });
    if (selectedProduct) {
      router.push(`/products/${selectedProduct}`);
    } else if (selectedBrand || selectedCategory) {
      const params = new URLSearchParams();
      if (selectedCategory) params.append("category", selectedCategory);
      if (selectedBrand) params.append("brand", selectedBrand);
      router.push(`/services?${params.toString()}`);
    } else {
      router.push("/services");
    }
  };

  if (variant === "hub") {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xl">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-[#047857]">
            <Zap size={16} />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#047857]">
              Instant Price Engine
            </div>
            <h2 className="font-bold text-[#0f172a] text-sm sm:text-base">
              Calculate Your Device Value in Seconds
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 items-end">
          <div className="col-span-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              1. Category
            </label>
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#0f172a] focus:outline-none focus:border-[#047857] focus:bg-white transition cursor-pointer pr-8"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id || cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="col-span-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              2. Brand
            </label>
            <div className="relative">
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#0f172a] focus:outline-none focus:border-[#047857] focus:bg-white transition cursor-pointer pr-8"
              >
                <option value="">All Brands</option>
                {filteredBrands.map((b) => (
                  <option key={b.id || b.slug} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="col-span-2 md:col-span-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              3. Model
            </label>
            <div className="relative">
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#0f172a] focus:outline-none focus:border-[#047857] focus:bg-white transition cursor-pointer pr-8"
              >
                <option value="">Select Exact Model</option>
                {filteredProducts.map((p) => (
                  <option key={p.id || p._id} value={p.id || p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="col-span-2 md:col-span-1">
            <button
              type="button"
              onClick={handleGetEvaluation}
              className="w-full bg-[#047857] hover:bg-[#065f46] text-white font-semibold py-2.5 px-5 rounded-xl transition flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
            >
              <Search size={15} />
              <span>Get Evaluation</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "service") {
    return (
      <div className="bg-[#052e22] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 space-y-5">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <h2 className="text-lg sm:text-2xl font-bold text-white">
            Calculate Your Device Value in 10 Seconds
          </h2>
          <p className="text-xs text-white/75">
            Choose your device brand and model to see your live guaranteed buyout quote.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 items-end">
          {/* 1. Category (Side by side with Brand on mobile) */}
          <div className="col-span-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-white/70 mb-1.5">
              1. Select Category
            </label>
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full appearance-none bg-white text-[#0f172a] rounded-xl px-3 py-3 text-xs sm:text-sm font-semibold focus:outline-none cursor-pointer pr-8"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id || cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* 2. Brand (Side by side with Category on mobile) */}
          <div className="col-span-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-white/70 mb-1.5">
              2. Select Brand
            </label>
            <div className="relative">
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full appearance-none bg-white text-[#0f172a] rounded-xl px-3 py-3 text-xs sm:text-sm font-semibold focus:outline-none cursor-pointer pr-8"
              >
                <option value="">All Brands</option>
                {filteredBrands.map((b) => (
                  <option key={b.id || b.slug} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* 3. Model */}
          <div className="col-span-2 md:col-span-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-white/70 mb-1.5">
              3. Select Model
            </label>
            <div className="relative">
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full appearance-none bg-white text-[#0f172a] rounded-xl px-3 py-3 text-xs sm:text-sm font-semibold focus:outline-none cursor-pointer pr-8"
              >
                <option value="">Select Exact Model</option>
                {filteredProducts.map((p) => (
                  <option key={p.id || p._id} value={p.id || p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* 4. Submit */}
          <div className="col-span-2 md:col-span-1">
            <button
              type="button"
              onClick={handleGetEvaluation}
              className="w-full bg-[#047857] hover:bg-[#065f46] text-white font-semibold py-3 px-5 rounded-xl transition flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
            >
              <Search size={15} />
              <span>Get Evaluation</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-3xl p-4 md:p-6 shadow-2xl shadow-emerald-950/5 max-w-4xl mx-auto">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 font-bold text-xs">
          <Zap size={16} />
        </div>
        <div>
          <h3 className="font-extrabold text-slate-800 text-sm md:text-base">
            Get Instant Evaluation Quote
          </h3>
          <p className="text-xs text-slate-500">Select category, brand & model to calculate live payout</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* 1. Category Dropdown */}
        <div className="relative">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
            1. Select Category
          </label>
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs md:text-sm font-semibold text-slate-800 focus:outline-none focus:border-emerald-500 focus:bg-white transition cursor-pointer pr-10"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id || cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* 2. Brand Dropdown */}
        <div className="relative">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
            2. Select Brand
          </label>
          <div className="relative">
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs md:text-sm font-semibold text-slate-800 focus:outline-none focus:border-emerald-500 focus:bg-white transition cursor-pointer pr-10"
            >
              <option value="">All Brands</option>
              {filteredBrands.map((b) => (
                <option key={b.id || b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* 3. Model Dropdown */}
        <div className="relative">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-1">
            3. Select Model
          </label>
          <div className="relative">
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs md:text-sm font-semibold text-slate-800 focus:outline-none focus:border-emerald-500 focus:bg-white transition cursor-pointer pr-10"
            >
              <option value="">Select Exact Model</option>
              {filteredProducts.map((p) => (
                <option key={p.id || p._id} value={p.id || p._id}>
                  {p.name}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-end">
          <button
            onClick={handleGetEvaluation}
            className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] text-slate-950 font-bold py-3.5 px-6 rounded-2xl transition-all duration-200 shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 text-xs md:text-sm cursor-pointer"
          >
            <Search size={16} />
            Get Evaluation
          </button>
        </div>
      </div>
    </div>
  );
}

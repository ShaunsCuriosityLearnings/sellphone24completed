"use client";

import React from "react";
import { Search, SlidersHorizontal, X, RotateCcw } from "lucide-react";

const CATEGORY_TABS = [
  { id: "all", label: "All Devices" },
  { id: "smartphones", label: "Smartphones" },
  { id: "tablets", label: "Tablets" },
  { id: "laptops", label: "Laptops" },
  { id: "smartwatches", label: "Smartwatches" },
  { id: "games", label: "Gaming & Consoles" },
];

export type SortOption = "featured" | "price-low" | "price-high" | "rating";

interface BuyFilterBarProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  activeCategory: string;
  setActiveCategory: (val: string) => void;
  selectedBrand: string;
  setSelectedBrand: (val: string) => void;
  availableBrands: string[];
  categoryBrands?: Array<{ name: string; count: number }>;
  minPrice: string;
  maxPrice: string;
  setPriceRange: (min: string, max: string) => void;
  sortBy: SortOption;
  setSortBy: (val: SortOption) => void;
  mobileFiltersOpen: boolean;
  setMobileFiltersOpen: (val: boolean) => void;
  hasActiveFilters: boolean;
  activeFilterCount: number;
  onResetAll: () => void;
}

export default function BuyFilterBar({
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
  selectedBrand,
  setSelectedBrand,
  availableBrands,
  categoryBrands = [],
  minPrice,
  maxPrice,
  setPriceRange,
  sortBy,
  setSortBy,
  mobileFiltersOpen,
  setMobileFiltersOpen,
  hasActiveFilters,
  activeFilterCount,
  onResetAll,
}: BuyFilterBarProps) {
  const budgetValue =
    minPrice === "all" && maxPrice === "all" ? "all" : `${minPrice}-${maxPrice}`;

  const handleBudgetChange = (val: string) => {
    if (val === "all") setPriceRange("all", "all");
    else if (val === "under-1500") setPriceRange("0", "1500");
    else if (val === "1500-3000") setPriceRange("1500", "3000");
    else if (val === "above-3000") setPriceRange("3000", "8000");
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-3 sm:p-4 flex flex-col gap-3 shadow-xs">
      {/* Category Navigation Tabs (Row 1 on Desktop, Row 2 on Mobile) */}
      <div className="order-2 sm:order-1 flex items-center gap-2 overflow-x-auto pb-0.5 sm:pb-1 sm:border-b sm:border-slate-100 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {CATEGORY_TABS.map((tab) => {
          const isActive = activeCategory.toLowerCase() === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCategory(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                isActive
                  ? "bg-slate-950 text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:text-slate-950 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search + Desktop Selects + Mobile Controls (Row 2 on Desktop, Row 1 + 3 on Mobile) */}
      <div className="order-1 sm:order-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by model, brand, or storage (e.g. iPhone 16 Pro, 256GB)..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-9 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Desktop Selects */}
        <div className="hidden sm:flex items-center gap-2 shrink-0 flex-wrap">
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            aria-label="Filter by brand"
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 cursor-pointer"
          >
            <option value="all">All Brands</option>
            {availableBrands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={budgetValue}
            onChange={(e) => handleBudgetChange(e.target.value)}
            aria-label="Filter by budget"
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 cursor-pointer"
          >
            <option value="all">Any Price</option>
            <option value="under-1500">Under AED 1,500</option>
            <option value="1500-3000">AED 1,500 – 3,000</option>
            <option value="above-3000">AED 3,000+</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Mobile Filters + Sort Row (appears below Category Tabs on Mobile) */}
      <div className="order-3 flex sm:hidden items-center gap-2">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-medium transition cursor-pointer ${
            hasActiveFilters || mobileFiltersOpen
              ? "bg-slate-950 text-white border-slate-950"
              : "bg-white text-slate-700 border-slate-200"
          }`}
        >
          <SlidersHorizontal size={13} />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-emerald-400 text-slate-950 text-[10px] font-bold flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          aria-label="Sort products"
          className="flex-1 bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-medium text-slate-800 focus:outline-none"
        >
          <option value="featured">Sort: Featured</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* Category-Specific Brands Strip */}
      {activeCategory !== "all" && categoryBrands.length > 0 && (
        <div className="order-4 flex items-center gap-2 overflow-x-auto pt-2 border-t border-slate-100 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <span className="text-[11px] font-medium text-slate-500 shrink-0">
            Brands:
          </span>
          <button
            type="button"
            onClick={() => setSelectedBrand("all")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              selectedBrand === "all"
                ? "bg-emerald-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            All
          </button>
          {categoryBrands.map((b) => {
            const isSel = selectedBrand.toLowerCase() === b.name.toLowerCase();
            return (
              <button
                key={b.name}
                type="button"
                onClick={() => setSelectedBrand(isSel ? "all" : b.name)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  isSel
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {b.name} <span className="opacity-70">({b.count})</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Mobile Expandable Filter Panel */}
      {mobileFiltersOpen && (
        <div
          id="mobile-filters-panel"
          className="order-5 sm:hidden pt-3 border-t border-slate-100 grid grid-cols-2 gap-2.5"
        >
          <div>
            <label className="text-[11px] font-medium text-slate-500 block mb-1">
              Brand
            </label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              aria-label="Mobile filter by brand"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-medium text-slate-800"
            >
              <option value="all">All Brands</option>
              {availableBrands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-medium text-slate-500 block mb-1">
              Budget
            </label>
            <select
              value={budgetValue}
              onChange={(e) => handleBudgetChange(e.target.value)}
              aria-label="Mobile filter by budget"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-medium text-slate-800"
            >
              <option value="all">Any Price</option>
              <option value="under-1500">Under AED 1,500</option>
              <option value="1500-3000">AED 1,500 – 3,000</option>
              <option value="above-3000">AED 3,000+</option>
            </select>
          </div>
        </div>
      )}

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="order-6 flex items-center flex-wrap gap-1.5 pt-1">
          {activeCategory !== "all" && (
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 hover:bg-slate-200 cursor-pointer"
            >
              <span>Category: {activeCategory}</span>
              <X size={12} />
            </button>
          )}
          {selectedBrand !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedBrand("all")}
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 hover:bg-slate-200 cursor-pointer"
            >
              <span>Brand: {selectedBrand}</span>
              <X size={12} />
            </button>
          )}
          {(minPrice !== "all" || maxPrice !== "all") && (
            <button
              type="button"
              onClick={() => setPriceRange("all", "all")}
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 hover:bg-slate-200 cursor-pointer"
            >
              <span>
                Price: AED {minPrice === "all" ? "0" : minPrice} –{" "}
                {maxPrice === "all" ? "+" : maxPrice}
              </span>
              <X size={12} />
            </button>
          )}
          {searchQuery.trim() !== "" && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 hover:bg-slate-200 cursor-pointer"
            >
              <span>Search: &ldquo;{searchQuery}&rdquo;</span>
              <X size={12} />
            </button>
          )}

          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:text-rose-700 px-2 py-1 cursor-pointer"
          >
            <RotateCcw size={11} />
            <span>Clear all</span>
          </button>
        </div>
      )}
    </div>
  );
}

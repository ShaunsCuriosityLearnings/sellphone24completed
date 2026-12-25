"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { ProductType, BrandType } from "@/types";
import { Search, SlidersHorizontal, X, ArrowRight } from "lucide-react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { analytics } from "@/lib/analytics";

interface ProductCatalogProps {
  initialProducts: ProductType[];
  brands: BrandType[];
  categoryName: string;
}

const PAGE_SIZE = 24;
const INITIAL_COLOR_LIMIT = 12;

const ProductCatalog = ({ initialProducts, brands }: ProductCatalogProps) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const initialBrandQuery = searchParams.get("brand");

  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    initialBrandQuery ? [initialBrandQuery.toLowerCase()] : []
  );
  const [selectedStorages, setSelectedStorages] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [showAllColors, setShowAllColors] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Only show brands that actually have products in this category
  const availableBrands = useMemo(() => {
    const productBrands = (initialProducts || [])
      .map((p) => (p?.brand || "").toLowerCase())
      .filter(Boolean);

    const matched = (brands || []).filter((b) => {
      const bName = (b.name || "").toLowerCase();
      const bSlug = (b.slug || "").toLowerCase();
      return productBrands.some(
        (pb) => pb === bName || pb === bSlug || pb.includes(bName) || bName.includes(pb)
      );
    });

    if (matched.length > 0) return matched;

    // Fallback: derive brand pills directly from initialProducts if brand docs didn't match
    const seen = new Set<string>();
    const derived: BrandType[] = [];
    (initialProducts || []).forEach((p) => {
      const name = (p?.brand || "").trim();
      const lower = name.toLowerCase();
      if (name && !seen.has(lower)) {
        seen.add(lower);
        derived.push({ id: lower, name, slug: lower } as BrandType);
      }
    });
    return derived;
  }, [initialProducts, brands]);

  const brandFilteredProducts = useMemo(() => {
    if (!selectedBrands || selectedBrands.length === 0) return initialProducts || [];
    const selectedLower = selectedBrands.map((b) => (b || "").toLowerCase());
    return (initialProducts || []).filter((p) => {
      if (!p) return false;
      const pBrand = (p.brand || "").toLowerCase();
      return selectedLower.some((sb) => pBrand.includes(sb) || sb.includes(pBrand));
    });
  }, [initialProducts, selectedBrands]);

  const availableStorages = useMemo(() => {
    const storages = new Set<string>();
    brandFilteredProducts.forEach((p) =>
      p.storages?.forEach((s) => {
        if (s?.size) storages.add(s.size);
      })
    );
    return Array.from(storages).sort();
  }, [brandFilteredProducts]);

  const availableColors = useMemo(() => {
    const colors = new Set<string>();
    brandFilteredProducts.forEach((p) =>
      p.colors?.forEach((c) => {
        if (c) colors.add(c);
      })
    );
    return Array.from(colors).sort();
  }, [brandFilteredProducts]);

  useEffect(() => {
    setSelectedStorages((prev) => prev.filter((s) => availableStorages.includes(s)));
    setSelectedColors((prev) => prev.filter((c) => availableColors.includes(c)));
  }, [availableStorages, availableColors]);

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (selectedBrands.length === 1) {
      params.set("brand", selectedBrands[0]);
    } else {
      params.delete("brand");
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [selectedBrands, pathname, router]);

  const filteredProducts = useMemo(() => {
    return (initialProducts || []).filter((product) => {
      if (!product) return false;
      const pName = (product.name || "").toLowerCase();
      const pBrand = (product.brand || "").toLowerCase();

      if (searchQuery && !pName.includes(searchQuery.toLowerCase())) {
        return false;
      }
      if (selectedBrands.length > 0) {
        const selectedBrandsLower = selectedBrands.map((b) => (b || "").toLowerCase());
        const matchesBrand = selectedBrandsLower.some(
          (sb) => pBrand.includes(sb) || sb.includes(pBrand)
        );
        if (!matchesBrand) return false;
      }
      if (selectedStorages.length > 0) {
        const selectedStoragesLower = selectedStorages.map((s) => (s || "").toLowerCase());
        const hasStorage = product.storages?.some(
          (s) => s?.size && selectedStoragesLower.includes(s.size.toLowerCase())
        );
        if (!hasStorage) return false;
      }
      if (selectedColors.length > 0) {
        const selectedColorsLower = selectedColors.map((c) => (c || "").toLowerCase());
        const hasColor = product.colors?.some(
          (c) => c && selectedColorsLower.includes(c.toLowerCase())
        );
        if (!hasColor) return false;
      }
      return true;
    });
  }, [initialProducts, searchQuery, selectedBrands, selectedStorages, selectedColors]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, selectedBrands, selectedStorages, selectedColors]);

  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 2) return;
    const timer = setTimeout(() => {
      analytics.track("search_performed", "search", {
        searchQuery: searchQuery.trim(),
        resultCount: filteredProducts.length,
      });
    }, 800);
    return () => clearTimeout(timer);
  }, [searchQuery, filteredProducts.length]);

  const toggleBrand = (brandSlug: string) => {
    const lower = brandSlug.toLowerCase();
    setSelectedBrands((prev) =>
      prev.includes(lower) ? prev.filter((b) => b !== lower) : [...prev, lower]
    );
  };

  const toggleStorage = (storage: string) => {
    setSelectedStorages((prev) =>
      prev.includes(storage) ? prev.filter((s) => s !== storage) : [...prev, storage]
    );
  };

  const toggleColor = (color: string) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const clearAllFilters = () => {
    setSelectedBrands([]);
    setSelectedStorages([]);
    setSelectedColors([]);
    setSearchQuery("");
  };

  const activeFilterCount =
    selectedBrands.length + selectedStorages.length + selectedColors.length + (searchQuery ? 1 : 0);

  const displayedColors = showAllColors
    ? availableColors
    : availableColors.slice(0, INITIAL_COLOR_LIMIT);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hiddenSeoProducts = filteredProducts.slice(visibleCount);

  const renderFilterSections = (includeSearch: boolean) => (
    <div className="space-y-5">
      {includeSearch && (
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-800">
            Search model
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="e.g. iPhone 15 Pro"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
          </div>
        </div>
      )}

      {availableBrands.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-800">Brands</div>
          <div className="flex flex-wrap gap-1.5">
            {availableBrands.map((b) => {
              const slug = (b.slug || b.name).toLowerCase();
              const isSelected = selectedBrands.includes(slug);
              return (
                <button
                  key={b.id || b._id || slug}
                  type="button"
                  onClick={() => toggleBrand(slug)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                    isSelected
                      ? "bg-emerald-700 text-white border-emerald-700"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-500"
                  }`}
                >
                  {b.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {availableStorages.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-800">Storage</div>
          <div className="flex flex-wrap gap-1.5">
            {availableStorages.map((st) => {
              const isSelected = selectedStorages.includes(st);
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => toggleStorage(st)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                    isSelected
                      ? "bg-emerald-700 text-white border-emerald-700"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-500"
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {availableColors.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-800">Available colours</div>
          <div className="flex flex-wrap gap-1.5">
            {displayedColors.map((color) => {
              const isSelected = selectedColors.includes(color);
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => toggleColor(color)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                    isSelected
                      ? "bg-emerald-700 text-white border-emerald-700"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-500"
                  }`}
                >
                  {color}
                </button>
              );
            })}
          </div>
          {availableColors.length > INITIAL_COLOR_LIMIT && (
            <button
              type="button"
              onClick={() => setShowAllColors((prev) => !prev)}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 pt-1 cursor-pointer"
            >
              {showAllColors ? "Show fewer colours" : "Show all colours"}
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start relative">
      {/* Mobile & Tablet Search + Filters Button */}
      <div className="lg:hidden w-full bg-white border border-slate-200/90 rounded-2xl p-2.5 flex items-center gap-2 shadow-xs">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search model"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 text-xs text-slate-900 focus:outline-none focus:bg-white transition"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
        </div>
        <button
          type="button"
          onClick={() => setIsMobileFiltersOpen(true)}
          className="px-4 py-2 bg-slate-950 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <SlidersHorizontal size={13} />
          <span>Filters ({activeFilterCount})</span>
        </button>
      </div>

      {/* Mobile & Tablet Filter Drawer */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-2xs"
            onClick={() => setIsMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-sm bg-white h-full flex flex-col justify-between shadow-2xl z-10">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-slate-950 text-sm">Filters</h2>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    Clear all
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1">
              {renderFilterSections(false)}
            </div>

            <div className="p-4 border-t border-slate-100 bg-white">
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen(false)}
                className="w-full py-3 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition cursor-pointer"
              >
                Show results ({filteredProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Left Filter Sidebar */}
      <aside className="hidden lg:block w-[270px] shrink-0 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold text-slate-950">Filters</h2>
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
          >
            Clear all
          </button>
        </div>

        {renderFilterSections(true)}
      </aside>

      {/* Right Catalog Area */}
      <div className="flex-1 w-full space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs sm:text-sm text-slate-600">
            Showing <span className="font-bold text-slate-950">{filteredProducts.length}</span> devices
          </p>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-slate-200/90 rounded-2xl p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-800">
              No devices match your selected filters.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center justify-center px-5 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {visibleProducts.map((product) => {
                const pId = product.id || (product as unknown as { _id?: string })._id;
                const storageSummary = (product.storages || [])
                  .slice(0, 2)
                  .map((s) => s.size)
                  .filter(Boolean)
                  .join(" · ");

                return (
                  <article
                    key={pId}
                    className="bg-white border border-slate-200/90 hover:border-emerald-500/50 rounded-2xl overflow-hidden flex flex-col h-full shadow-2xs transition"
                  >
                    <Link
                      href={`/products/${pId}`}
                      className="w-full h-[140px] sm:h-[170px] lg:h-[180px] bg-white border-b border-slate-100 p-3 flex items-center justify-center shrink-0"
                    >
                      {product.images?.frontView && (
                        <img
                          src={product.images.frontView}
                          alt={product.name}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain"
                        />
                      )}
                    </Link>

                    <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-1">
                        {product.brand && (
                          <div className="text-[11px] font-medium text-slate-500 truncate">
                            {product.brand}
                          </div>
                        )}
                        <Link href={`/products/${pId}`} className="block">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-950 line-clamp-2 leading-snug hover:text-emerald-700 transition-colors">
                            {product.name}
                          </h3>
                        </Link>
                        {storageSummary && (
                          <div className="text-[11px] text-slate-500 truncate">
                            {storageSummary}
                          </div>
                        )}
                      </div>

                      <div className="mt-auto space-y-2.5 pt-1">
                        {typeof product.basePrice === "number" && product.basePrice > 0 && (
                          <div>
                            <div className="text-[10px] text-slate-500">Get up to</div>
                            <div className="text-sm sm:text-base font-bold text-emerald-700 tabular-nums">
                              AED {product.basePrice.toLocaleString()}
                            </div>
                          </div>
                        )}
                        <Link
                          href={`/products/${pId}`}
                          className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition"
                        >
                          <span>Sell</span>
                          <ArrowRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Keep all remaining model links in DOM/HTML for SEO */}
            {hiddenSeoProducts.length > 0 && (
              <div className="sr-only" aria-hidden="true">
                {hiddenSeoProducts.map((p) => {
                  const pId = p.id || (p as unknown as { _id?: string })._id;
                  return (
                    <Link key={`seo-${pId}`} href={`/products/${pId}`}>
                      {p.name}
                    </Link>
                  );
                })}
              </div>
            )}

            {filteredProducts.length > visibleCount && (
              <div className="flex justify-center pt-4">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="px-6 py-2.5 rounded-full bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-xs font-semibold transition cursor-pointer shadow-2xs"
                >
                  Show more devices
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ProductCatalog;

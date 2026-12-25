"use client";

import useCartStore from "@/app/stores/cartStore";
import { ProductType } from "@/types";
import { conditions as defaultConditions } from "@/data/mockData";
import { api } from "@/lib/api";
import { 
  BadgeCheck, 
  Info, 
  Scale, 
  ShoppingBag, 
  Zap, 
  CheckCircle2, 
  Minus, 
  Plus, 
  MessageCircle, 
  Check, 
  Clock 
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { analytics } from "@/lib/analytics";
import { pushDataLayer } from "@/lib/gtm";

const COLOR_SWATCH_MAP: Record<string, string> = {
  black: "bg-slate-900",
  "space black": "bg-slate-900",
  "space gray": "bg-slate-700",
  gray: "bg-slate-600",
  silver: "bg-slate-200 border-slate-300",
  white: "bg-white border-slate-300",
  gold: "bg-amber-200",
  blue: "bg-blue-600",
  "sky blue": "bg-sky-400",
  "deep purple": "bg-purple-900",
  purple: "bg-purple-600",
  green: "bg-emerald-600",
  pink: "bg-pink-300",
  red: "bg-rose-600",
  titanium: "bg-stone-400",
  "natural titanium": "bg-stone-300",
  "desert titanium": "bg-amber-100 border-amber-300",
};

const ProductInteraction = ({ product }: { product: ProductType }) => {
  const router = useRouter();
  const { addToCart } = useCartStore();

  const [conditionList, setConditionList] = useState(defaultConditions);
  const [selectedStorage, setSelectedStorage] = useState(product.storages[0]?.size || "");
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || "Standard");
  const [selectedCondition, setSelectedCondition] = useState(defaultConditions[0].slug);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    api.getConditionRules().then((rules) => {
      const source = Array.isArray(rules) && rules.length > 0
        ? rules.map((r) => ({
            id: r.key,
            name: r.label,
            slug: r.key,
            multiplier: r.multiplier,
            description: r.desc || r.sublabel || "",
            roundingStep: r.roundingStep || 10,
            isActive: r.isActive !== false,
          }))
        : defaultConditions.map((c) => ({ ...c, roundingStep: 10, isActive: true }));

      if (product.useCustomConditions && Array.isArray(product.conditionOverrides) && product.conditionOverrides.length > 0) {
        const merged = source
          .map((c) => {
            const ov = product.conditionOverrides!.find((o) => o.key === c.slug);
            if (!ov) return c;
            return {
              ...c,
              name: ov.label || c.name,
              multiplier: typeof ov.multiplier === "number" ? ov.multiplier : c.multiplier,
              description: ov.desc || ov.sublabel || c.description,
              isActive: ov.isActive !== false,
            };
          })
          .filter((c) => c.isActive !== false);
        const finalList = merged.length > 0 ? merged : source;
        setConditionList(finalList);
        if (!finalList.some((c) => c.slug === selectedCondition)) {
          setSelectedCondition(finalList[0].slug);
        }
      } else {
        setConditionList(source);
      }
    }).catch(() => {});
  }, [product.useCustomConditions, product.conditionOverrides]);

  // Retrieve selected condition multiplier
  const activeCondition = conditionList.find((c) => c.slug === selectedCondition) || conditionList[0];
  const conditionMultiplier = activeCondition.multiplier;

  // Calculate live expected payout quote (backend authoritative with local fallback)
  const basePrice = product.basePrice;
  const storageBoost = product.storages.find((s) => s.size === selectedStorage)?.priceBoost || 0;
  const step = (activeCondition as any).roundingStep || 10;
  const fallbackUnitPrice = Math.round(((basePrice + storageBoost) * conditionMultiplier) / step) * step;
  const [serverUnitPrice, setServerUnitPrice] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    api.calculateQuote({
      productId: product._id || product.id,
      storage: selectedStorage,
      conditionKey: activeCondition.slug,
      quantity,
      basePrice,
      storageBoost,
    }).then((res) => {
      if (active && typeof res?.unitPrice === "number") {
        setServerUnitPrice(res.unitPrice);
      }
    }).catch(() => {});
    return () => { active = false; };
  }, [product._id, product.id, selectedStorage, activeCondition.slug, quantity, basePrice, storageBoost]);

  const unitPrice = serverUnitPrice !== null ? serverUnitPrice : fallbackUnitPrice;
  const totalPrice = unitPrice * quantity;

  // Track initial valuation completion on load & on recalculations
  useEffect(() => {
    analytics.track("valuation_completed", "valuation", {
      model: product.name,
      brand: typeof product.brand === "string" ? product.brand : (product.brand as any)?.name || "Apple",
      storage: selectedStorage,
      color: selectedColor,
      condition: activeCondition.name,
      calculatedPrice: unitPrice,
    });

    if (selectedStorage && selectedCondition && totalPrice > 0) {
      pushDataLayer({
        event: "valuation_completed",
        device_id: product.id || (product as any)._id,
        device_name: product.name,
        device_brand: typeof product.brand === "string" ? product.brand : (product.brand as any)?.name,
        device_category: product.category,
        selected_storage: selectedStorage,
        selected_color: selectedColor,
        selected_condition: activeCondition.name,
        quantity,
        estimated_value: totalPrice,
        currency: "AED",
      });
    }
  }, [selectedStorage, selectedColor, selectedCondition, unitPrice, product, quantity, totalPrice, activeCondition.name]);

  const handleStorageChange = (storage: string) => {
    setSelectedStorage(storage);
    analytics.track("recalculation_performed", "behaviour", {
      model: product.name,
      storage,
      condition: activeCondition.name,
      calculatedPrice: unitPrice,
    });
  };

  const handleConditionChange = (condSlug: string) => {
    setSelectedCondition(condSlug);
    analytics.track("recalculation_performed", "behaviour", {
      model: product.name,
      condition: condSlug,
      calculatedPrice: unitPrice,
    });
  };

  const handleAddToSellList = () => {
    analytics.track("offer_accepted", "conversion", {
      model: product.name,
      storage: selectedStorage,
      condition: activeCondition.name,
      calculatedPrice: unitPrice,
    });
    pushDataLayer({
      event: "add_to_sell_list",
      device_id: product.id || (product as any)._id,
      device_name: product.name,
      estimated_value: totalPrice,
      currency: "AED",
    });
    addToCart({
      id: product.id,
      name: product.name,
      brand: product.brand,
      category: product.category,
      basePrice: product.basePrice,
      selectedStorage,
      selectedColor,
      selectedCondition: activeCondition.name,
      quantity,
      calculatedPrice: unitPrice,
      images: product.images,
      shortDescription: product.shortDescription,
    });
    toast.success("Added to Sell List!");
  };

  const handleSellInstantly = () => {
    analytics.track("offer_accepted", "conversion", {
      model: product.name,
      storage: selectedStorage,
      condition: activeCondition.name,
      calculatedPrice: unitPrice,
    });
    pushDataLayer({
      event: "begin_checkout_sell_now",
      device_id: product.id || (product as any)._id,
      device_name: product.name,
      estimated_value: totalPrice,
      currency: "AED",
    });
    addToCart({
      id: product.id,
      name: product.name,
      brand: product.brand,
      category: product.category,
      basePrice: product.basePrice,
      selectedStorage,
      selectedColor,
      selectedCondition: activeCondition.name,
      quantity,
      calculatedPrice: unitPrice,
      images: product.images,
      shortDescription: product.shortDescription,
    });
    router.push("/cart?step=1");
  };

  const whatsappMessage = encodeURIComponent(
    `Hi SellPhoneCash! I want to sell my ${product.brand} ${product.name} (${selectedStorage}, Color: ${selectedColor}, Condition: ${activeCondition.name}, Qty: ${quantity}) for the locked price of AED ${totalPrice.toLocaleString()} in Dubai. Please schedule my free 3-hour doorstep collection.`
  );

  return (
    <div className="flex flex-col gap-5 text-[#0f172a]">
      {/* 1. LIVE VALUATION PRICE (Near Top) */}
      <div className="space-y-1">
        <p className="text-xs font-medium text-slate-500">
          Instant Guaranteed Cash Offer
        </p>
        <div className="flex flex-wrap items-baseline gap-3">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#047857] tracking-tight tabular-nums">
            AED {totalPrice.toLocaleString()}
          </h2>
          <span className="text-sm font-medium text-slate-400 line-through tabular-nums">
            AED {Math.round(totalPrice * 1.18).toLocaleString()}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#047857] bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
            <Clock size={11} />
            <span>Price Locked for 7 Days</span>
          </span>
        </div>
      </div>

      <hr className="border-slate-200" />

      {/* 2. COMPACT ALIGNED OPTIONS */}
      <div className="space-y-4">
        {/* COLOR */}
        {Array.isArray(product.colors) && product.colors.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-2 sm:gap-4 items-start">
            <div className="pt-1">
              <div className="text-xs font-semibold text-[#0f172a]">Color</div>
              <div className="text-xs text-slate-500">{selectedColor}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((color) => {
                const isSelected = selectedColor === color;
                const lower = color.toLowerCase();
                const swatchClass = COLOR_SWATCH_MAP[lower] || "bg-slate-400";

                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    title={color}
                    aria-label={`Select color ${color}`}
                    className={`w-11 h-11 rounded-full flex items-center justify-center border transition cursor-pointer ${
                      isSelected
                        ? "border-[#047857] ring-2 ring-[#047857]/25 bg-white"
                        : "border-slate-200 bg-white hover:border-slate-400"
                    }`}
                  >
                    <span className={`w-7 h-7 rounded-full border ${swatchClass}`} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STORAGE */}
        {Array.isArray(product.storages) && product.storages.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-2 sm:gap-4 items-start">
            <div className="pt-1">
              <div className="text-xs font-semibold text-[#0f172a]">Storage</div>
              <div className="text-xs text-slate-500">{selectedStorage}</div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {product.storages.map((storageObj) => {
                const storage = storageObj.size;
                const boost = storageObj.priceBoost || 0;
                const isSelected = selectedStorage === storage;

                return (
                  <button
                    key={storage}
                    type="button"
                    onClick={() => handleStorageChange(storage)}
                    className={`min-h-[44px] py-2 px-2.5 rounded-xl border text-center transition cursor-pointer ${
                      isSelected
                        ? "border-[#047857] bg-emerald-50/70 text-[#0f172a] font-bold"
                        : "border-slate-200 bg-white hover:border-slate-300 text-slate-700 font-medium"
                    }`}
                  >
                    <div className="text-xs leading-tight">{storage}</div>
                    <div
                      className={`text-[10px] mt-0.5 leading-tight ${
                        boost > 0 ? "text-[#047857] font-semibold" : "text-slate-400"
                      }`}
                    >
                      {boost > 0 ? `+AED ${boost}` : "Standard"}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* CONDITION */}
        <div className="grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-2 sm:gap-4 items-start">
          <div className="pt-1">
            <div className="text-xs font-semibold text-[#0f172a]">Condition</div>
            <div className="text-xs text-slate-500">{activeCondition.name}</div>
          </div>
          <div className="space-y-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {conditionList.map((cond) => {
                const isSelected = selectedCondition === cond.slug;
                return (
                  <button
                    key={cond.slug}
                    type="button"
                    onClick={() => handleConditionChange(cond.slug)}
                    className={`min-h-[44px] py-2 px-2.5 rounded-xl border text-center transition cursor-pointer ${
                      isSelected
                        ? "border-[#047857] bg-emerald-50/70 text-[#0f172a] font-bold"
                        : "border-slate-200 bg-white hover:border-slate-300 text-slate-700 font-medium"
                    }`}
                  >
                    <div className="text-xs leading-tight truncate">{cond.name}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5 leading-tight">
                      {Math.round(cond.multiplier * 100)}%
                    </div>
                  </button>
                );
              })}
            </div>
            {activeCondition.description && (
              <p className="text-[11px] text-slate-500 flex items-start gap-1.5">
                <Info size={13} className="text-[#047857] shrink-0 mt-0.5" />
                <span>{activeCondition.description}</span>
              </p>
            )}
          </div>
        </div>

        {/* QUANTITY */}
        <div className="grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-2 sm:gap-4 items-center">
          <div>
            <div className="text-xs font-semibold text-[#0f172a]">Quantity</div>
            <div className="text-[11px] text-slate-500">Guaranteed 7-Day Offer</div>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center border border-slate-200 rounded-xl bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="w-11 h-11 flex items-center justify-center hover:bg-slate-50 text-slate-700 disabled:opacity-40 transition cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus size={14} />
              </button>
              <span className="px-3 font-bold text-xs text-[#0f172a] min-w-[32px] text-center tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                disabled={quantity >= 10}
                className="w-11 h-11 flex items-center justify-center hover:bg-slate-50 text-slate-700 disabled:opacity-40 transition cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. ACTION BUTTONS + WHATSAPP */}
      <div className="space-y-2.5 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleSellInstantly}
            className="w-full min-h-[46px] bg-[#047857] hover:bg-[#065f46] text-white px-5 py-3 rounded-full font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Zap size={15} />
            <span>Sell Now &amp; Book Pickup</span>
          </button>

          <button
            type="button"
            onClick={handleAddToSellList}
            className="w-full min-h-[46px] bg-white hover:bg-slate-50 border border-[#0f172a] text-[#0f172a] px-5 py-3 rounded-full font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShoppingBag size={15} />
            <span>Add to Sell List</span>
          </button>
        </div>

        <a
          href={`https://wa.me/971555549817?text=${whatsappMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-[#047857] hover:bg-emerald-50/70 font-semibold text-xs transition cursor-pointer"
        >
          <MessageCircle size={15} />
          <span>Need help? Chat on WhatsApp for instant quote</span>
        </a>
      </div>
    </div>
  );
};

export default ProductInteraction;

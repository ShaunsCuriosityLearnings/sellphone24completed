"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { BuyProductType } from "@/types";

interface BuyProductCardProps {
  phone: BuyProductType;
  className?: string;
}

export default function BuyProductCard({ phone, className = "" }: BuyProductCardProps) {
  const pId = phone.slug || phone.id || (phone as any)._id;
  const href = `/buy-phones/${pId}`;
  const storageLabel = phone.selectedStorage || phone.storages?.[0]?.size;
  const hasStorage = Boolean(storageLabel && storageLabel !== "Standard");
  const savings =
    phone.originalPrice && phone.originalPrice > phone.price
      ? phone.originalPrice - phone.price
      : null;
  const stockLabel =
    typeof phone.stock === "number" && phone.stock > 0
      ? phone.stock === 1
        ? "1 unit"
        : `${phone.stock} units`
      : null;
  const imageSrc =
    phone.images?.frontView || phone.gallery?.[0] || "/products/iphone-pro-max.jpg";

  return (
    <Link
      href={href}
      className={`group bg-white border border-slate-200/90 rounded-2xl overflow-hidden transition-all duration-200 hover:border-slate-300 hover:shadow-[0_8px_30px_rgb(15,23,42,0.06)] flex flex-row lg:flex-col p-3 lg:p-0 gap-3.5 lg:gap-0 ${className}`}
    >
      {/* Product Image Stage */}
      <div className="relative w-[112px] h-[112px] sm:w-[130px] sm:h-[130px] lg:w-full lg:h-auto lg:aspect-[4/3] shrink-0 bg-slate-50/90 rounded-xl lg:rounded-none lg:border-b border-slate-100 overflow-hidden flex items-center justify-center p-2 lg:p-5">
        <div className="relative w-full h-full">
          <Image
            src={imageSrc}
            alt={phone.title}
            fill
            className="object-contain transition-transform duration-300 ease-out group-hover:scale-[1.04]"
            sizes="(max-width: 1024px) 130px, 25vw"
          />
        </div>

        {/* Stock Indicator */}
        {stockLabel && (
          <span className="absolute top-1.5 left-1.5 lg:top-3 lg:left-3 text-[10px] lg:text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/95 text-slate-700 border border-slate-200/80 shadow-2xs">
            {stockLabel}
          </span>
        )}

        {/* Desktop Savings Badge */}
        {savings ? (
          <span className="hidden lg:inline-block absolute top-3 right-3 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80">
            Save AED {savings.toLocaleString()}
          </span>
        ) : null}
      </div>

      {/* Product Details */}
      <div className="lg:p-4 flex-1 min-w-0 flex flex-col justify-between gap-2 lg:gap-3.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] lg:text-[11px] font-semibold uppercase tracking-wider text-emerald-700 truncate">
              {phone.brand}
            </span>
            {hasStorage && (
              <span className="text-[10px] lg:text-[11px] font-medium text-slate-400 shrink-0">
                {storageLabel}
              </span>
            )}
          </div>

          <h3
            className="text-[14px] lg:text-[15px] font-semibold text-slate-950 leading-snug line-clamp-2 lg:min-h-[42px] mt-0.5 lg:mt-1 group-hover:text-emerald-700 transition-colors"
            title={phone.title}
          >
            {phone.title}
          </h3>

          {phone.isConditionVisible !== false && phone.condition ? (
            <p className="text-[11px] lg:text-xs text-slate-500 mt-0.5 lg:mt-1 truncate">
              {phone.condition}
            </p>
          ) : (
            <p className="hidden lg:block text-xs text-transparent select-none mt-1" aria-hidden="true">
              &nbsp;
            </p>
          )}
        </div>

        {/* Pricing & CTA Row */}
        <div className="lg:pt-3 lg:border-t lg:border-slate-100 flex items-end justify-between gap-2">
          <div className="min-w-0">
            {savings ? (
              <span className="inline-block lg:hidden text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 mb-1">
                Save AED {savings.toLocaleString()}
              </span>
            ) : null}
            <div className="text-base lg:text-lg font-bold text-slate-950 tabular-nums leading-none truncate">
              AED {phone.price.toLocaleString()}
            </div>
            {phone.originalPrice && phone.originalPrice > phone.price && (
              <div className="text-[11px] lg:text-xs text-slate-400 line-through tabular-nums mt-1">
                AED {phone.originalPrice.toLocaleString()}
              </div>
            )}
          </div>

          <span className="inline-flex items-center justify-center text-xs font-semibold text-white bg-[#047857] group-hover:bg-[#065f46] px-4 py-2 rounded-lg transition-colors shrink-0">
            View
          </span>
        </div>
      </div>
    </Link>
  );
}

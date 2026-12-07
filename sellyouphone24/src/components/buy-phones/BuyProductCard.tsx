"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BuyProductType } from "@/types";

interface BuyProductCardProps {
  phone: BuyProductType;
}

export default function BuyProductCard({ phone }: BuyProductCardProps) {
  const pId = phone.slug || phone.id || (phone as any)._id;
  const href = `/buy-phones/${pId}`;
  const storageLabel = phone.selectedStorage || phone.storages?.[0]?.size;
  const savings =
    phone.originalPrice && phone.originalPrice > phone.price
      ? phone.originalPrice - phone.price
      : null;

  return (
    <Link
      href={href}
      className="group bg-white border border-slate-200/90 rounded-2xl overflow-hidden transition-all duration-200 hover:border-slate-300 hover:shadow-[0_8px_30px_rgb(15,23,42,0.06)] flex flex-col"
    >
      {/* Product Image Stage */}
      <div className="relative aspect-[4/3] w-full bg-slate-50/90 border-b border-slate-100 overflow-hidden flex items-center justify-center p-5">
        <div className="relative w-full h-full">
          <Image
            src={phone.images?.frontView || "/products/iphone-pro-max.jpg"}
            alt={phone.title}
            fill
            className="object-contain transition-transform duration-300 ease-out group-hover:scale-[1.04]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
          />
        </div>

        {/* Subtle Stock Indicator */}
        {typeof phone.stock === "number" && phone.stock > 0 && (
          <span className="absolute top-3 left-3 text-[11px] font-medium px-2 py-0.5 rounded-md bg-white/95 text-slate-700 border border-slate-200/80 shadow-2xs">
            {phone.stock === 1 ? "1 unit" : `${phone.stock} units`}
          </span>
        )}

        {/* Restrained Savings Badge */}
        {savings ? (
          <span className="absolute top-3 right-3 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/80">
            Save AED {savings.toLocaleString()}
          </span>
        ) : null}
      </div>

      {/* Product Details */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
              {phone.brand}
            </span>
            {storageLabel && storageLabel !== "Standard" && (
              <span className="text-[11px] font-medium text-slate-500">
                {storageLabel}
              </span>
            )}
          </div>

          <h3
            className="text-sm sm:text-[15px] font-semibold text-slate-950 leading-snug line-clamp-2 mt-1 group-hover:text-emerald-700 transition-colors"
            title={phone.title}
          >
            {phone.title}
          </h3>

          {phone.isConditionVisible !== false && phone.condition && (
            <p className="text-xs text-slate-500 mt-1 truncate">
              {phone.condition}
            </p>
          )}
        </div>

        {/* Pricing & CTA Row */}
        <div className="pt-3 border-t border-slate-100 flex items-end justify-between gap-2">
          <div>
            <div className="text-base sm:text-lg font-bold text-slate-950 tabular-nums leading-none">
              AED {phone.price.toLocaleString()}
            </div>
            {phone.originalPrice && phone.originalPrice > phone.price && (
              <div className="text-xs text-slate-400 line-through tabular-nums mt-1">
                AED {phone.originalPrice.toLocaleString()}
              </div>
            )}
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 bg-slate-100 group-hover:bg-emerald-600 group-hover:text-white px-3 py-1.5 rounded-lg transition-colors shrink-0">
            <span>View</span>
            <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </Link>
  );
}


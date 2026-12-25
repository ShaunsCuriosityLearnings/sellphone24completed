import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, ShieldCheck, Zap } from "lucide-react";

interface LocationPanoramicCtaProps {
  locationName: string;
  pickupSpeed?: string;
}

export default function LocationPanoramicCta({ locationName, pickupSpeed = "Within 2 Hours" }: LocationPanoramicCtaProps) {
  return (
    <section className="relative w-full bg-[#052e22] text-white overflow-hidden">
      <div className="absolute inset-0 opacity-20">
        <Image
          src="/images/dubai-hero-phones.jpg"
          alt={`Sell Your Phone in ${locationName}`}
          fill
          className="object-cover object-center"
        />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 text-center space-y-5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6ee7b7]">
          Doorstep Collection Active in {locationName}
        </div>

        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
          Your Cash Payout Starts Here.
        </h2>

        <p className="text-xs sm:text-sm md:text-base text-white/80 max-w-xl mx-auto leading-relaxed">
          Licensed courier dispatch arriving in {pickupSpeed} across {locationName}. 2-minute diagnostic check, verified data wipe, and immediate cash in hand.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/services"
            className="w-full sm:w-auto inline-flex items-center justify-center bg-[#6ee7b7] hover:bg-emerald-300 text-[#052e22] font-bold text-xs sm:text-sm px-7 py-3 rounded-full transition"
          >
            Schedule Free Pickup
          </Link>

          <a
            href={`https://wa.me/971555549817?text=${encodeURIComponent(
              `Hi SellPhoneCash! I am in ${locationName} and want to book a doorstep courier pickup for cash.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center border border-white/25 hover:bg-white/10 text-white font-semibold text-xs sm:text-sm px-7 py-3 rounded-full transition"
          >
            WhatsApp Us
          </a>
        </div>

        <div className="text-[11px] text-white/70 pt-1">
          Zero Inspection Fees · Instant Cash or Bank Wire
        </div>
      </div>
    </section>
  );
}

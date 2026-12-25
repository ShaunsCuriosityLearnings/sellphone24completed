import React from "react";
import { Compass, Tag, ShieldCheck, Headphones, Zap, Banknote, Truck } from "lucide-react";

interface LocationTrustBarProps {
  locationName: string;
  pickupSpeed?: string;
}

export default function LocationTrustBar({ locationName, pickupSpeed = "Within 2 Hours" }: LocationTrustBarProps) {
  const features = [
    {
      icon: Truck,
      title: "Complimentary Pickup",
      desc: `Direct to your door in ${locationName} (${pickupSpeed}).`,
    },
    {
      icon: Tag,
      title: "Best Price Guarantee",
      desc: "Top UAE market payouts with a 7-day price lock.",
    },
    {
      icon: ShieldCheck,
      title: "Safe & Certified Wipe",
      desc: "100% military-grade data erasure on the spot.",
    },
    {
      icon: Headphones,
      title: "24/7 Priority Support",
      desc: "Live WhatsApp dispatch assistance across Dubai.",
    },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 items-start">
        {features.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full border border-slate-200 bg-white flex items-center justify-center shrink-0 text-[#047857]">
                <Icon size={17} className="stroke-[1.75]" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-xs sm:text-sm font-bold text-[#0f172a]">
                  {item.title}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-500 leading-snug">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

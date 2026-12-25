import React from "react";
import { Users, Banknote, Star, Clock } from "lucide-react";

interface LocationProofStatsProps {
  locationName: string;
  pickupSpeed?: string;
}

export default function LocationProofStats({ locationName, pickupSpeed = "Within 2 Hours" }: LocationProofStatsProps) {
  const stats = [
    {
      icon: Users,
      value: "10,000+",
      label: "Happy UAE Sellers",
    },
    {
      icon: Banknote,
      value: "AED 25M+",
      label: "Instant Cash Paid",
    },
    {
      icon: Star,
      value: "4.9",
      label: "Average Google Rating",
      starHighlight: true,
    },
    {
      icon: Clock,
      value: pickupSpeed,
      label: `Arrival in ${locationName}`,
    },
  ];

  return (
    <div className="w-full bg-[#031f17] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {stats.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="text-xl sm:text-2xl font-extrabold text-white tabular-nums">
                {item.value}
              </div>
              <div className="text-[11px] sm:text-xs text-white/70">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

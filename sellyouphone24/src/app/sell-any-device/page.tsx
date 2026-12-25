import type { Metadata } from "next";
import { Smartphone } from "lucide-react";
import SellAnyDeviceClient from "@/components/SellAnyDeviceClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sell Any Device in Dubai | Custom Quote",
  description:
    "Can't find your phone, laptop, tablet, or gaming console in our catalog? Submit your device details for a custom cash quote in Dubai & UAE.",
  alternates: {
    canonical: "https://www.sellphonecash.com/sell-any-device",
  },
  openGraph: {
    title: "Sell Any Device in Dubai | Custom Quote | SellPhoneCash",
    description:
      "Submit your device details for a fast custom cash buyback quote in Dubai & UAE.",
    url: "https://www.sellphonecash.com/sell-any-device",
    siteName: "SellPhoneCash",
    type: "website",
  },
};

export default function SellAnyDevicePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-10 space-y-4">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <Smartphone size={32} />
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold text-slate-800 tracking-tight">
          Sell Any Device
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto">
          Can&apos;t find your device in our standard catalog? No problem! Fill out the form below with your device details, and our team will get back to you with a custom quote.
        </p>
      </div>

      <SellAnyDeviceClient />
    </div>
  );
}

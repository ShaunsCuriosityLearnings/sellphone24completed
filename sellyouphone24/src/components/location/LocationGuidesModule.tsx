import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, Clock, ShieldCheck, Zap } from "lucide-react";

interface LocationGuidesModuleProps {
  locationName: string;
}

export default function LocationGuidesModule({ locationName }: LocationGuidesModuleProps) {
  const guides = [
    {
      title: `How Doorstep Courier Collection Works in ${locationName}`,
      desc: "Learn how our licensed mobile technician arrives at your lobby, tests hardware in 2 minutes, and issues immediate cash.",
      image: "/images/doorstep-van-pickup.jpg",
      readTime: "3 min read",
      tag: "Process Guide",
      link: "/blogs",
    },
    {
      title: "How We Perform 100% Certified Data Wipe In Front of You",
      desc: "Zero data leakage risk. We guide you through iCloud/Google deregistration and perform permanent factory sanitization.",
      image: "/images/dubai-hero-phones.jpg",
      readTime: "4 min read",
      tag: "Data Security",
      link: "/blogs",
    },
  ];

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="bg-emerald-50/70 border border-emerald-100 rounded-3xl p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
              Need Guidance?
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a] tracking-tight leading-tight">
              {locationName}{" "}Trade-In Stories &amp; Guides
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Selling directly to verified licensed buyers protects you from Dubizzle lowballers, counterfeit currency, and meeting strangers in parking lots.
            </p>

            <div className="pt-1">
              <Link
                href="/blogs"
                className="inline-flex items-center gap-2 bg-white border border-slate-300 hover:border-[#047857] text-[#0f172a] font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-full transition"
              >
                <span>Read Trade-In Guides</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {guides.map((item, idx) => (
              <Link
                key={idx}
                href={item.link}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-[#047857] transition flex flex-col justify-between group"
              >
                <div className="relative h-40 sm:h-44 w-full overflow-hidden bg-slate-100">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#047857]">
                      {item.tag}
                    </div>
                    <h3 className="text-xs sm:text-sm font-bold text-[#0f172a] group-hover:text-[#047857] transition-colors line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px] font-semibold text-slate-400">
                    <span>{item.readTime}</span>
                    <span className="text-[#047857] font-bold flex items-center gap-1">
                      <span>Read Story</span>
                      <ArrowRight size={10} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

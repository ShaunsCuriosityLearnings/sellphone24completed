"use client";

import { useEffect, useRef, useState } from "react";
import { ShieldCheck, Truck, Award, Calendar, PhoneCall } from "lucide-react";

const TRUST_ITEMS = [
  { icon: PhoneCall, title: "25,000+", desc: "Phones Purchased" },
  { icon: Calendar, title: "Since 2014", desc: "10+ Years Trust" },
  { icon: Award, title: "They've Survived", desc: "Built on Reliability" },
  { icon: ShieldCheck, title: "Licensed UAE", desc: "Official Business" },
  { icon: Truck, title: "Free Doorstep Pickup", desc: "Across Dubai & UAE" },
];

export default function TrustStatsBar({ variant = "default" }: { variant?: "default" | "service" | "hub" }) {
  const marqueeRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if ((variant !== "service" && variant !== "hub") || paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = setInterval(() => {
      const el = marqueeRef.current;
      if (!el || el.scrollWidth <= el.clientWidth) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: 170, behavior: "smooth" });
      }
    }, 2600);
    return () => clearInterval(timer);
  }, [variant, paused]);

  if (variant === "hub") {
    return (
      <section className="bg-slate-50 border border-slate-200 rounded-2xl p-3 sm:p-5">
        <div
          ref={marqueeRef}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="md:hidden flex overflow-x-auto snap-x snap-mandatory gap-3 no-scrollbar"
        >
          {TRUST_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="w-[46%] min-w-[155px] shrink-0 snap-start bg-white border border-slate-200 rounded-xl p-3 text-center flex flex-col items-center justify-center space-y-1"
              >
                <Icon size={17} className="text-[#047857]" />
                <div className="text-sm font-bold text-[#0f172a]">{item.title}</div>
                <div className="text-[11px] text-slate-500">{item.desc}</div>
              </div>
            );
          })}
        </div>

        <div className="hidden md:grid md:grid-cols-5 gap-4 text-center divide-x divide-slate-200 items-center">
          {TRUST_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="flex flex-col items-center justify-center px-2 py-1">
                <Icon size={18} className="text-[#047857] mb-1" />
                <div className="text-base font-bold text-[#0f172a]">{item.title}</div>
                <div className="text-xs text-slate-500">{item.desc}</div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  if (variant === "service") {
    return (
      <section className="bg-[#052e22] text-white rounded-2xl p-4 sm:p-6">
        {/* Mobile Auto-Scrolling Strip (pauses on touch, respects reduced motion) */}
        <div
          ref={marqueeRef}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="md:hidden flex overflow-x-auto snap-x snap-mandatory gap-3 no-scrollbar"
        >
          {TRUST_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="w-[46%] min-w-[155px] shrink-0 snap-start bg-white/5 border border-white/10 rounded-xl p-3.5 text-center flex flex-col items-center justify-center space-y-1"
              >
                <Icon size={18} className="text-[#6ee7b7] mb-0.5" />
                <div className="text-sm font-bold text-white">{item.title}</div>
                <div className="text-[11px] text-white/70">{item.desc}</div>
              </div>
            );
          })}
        </div>

        {/* Desktop 5-Column Grid */}
        <div className="hidden md:grid md:grid-cols-5 gap-4 text-center divide-x divide-white/10 items-center">
          {TRUST_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="flex flex-col items-center justify-center px-2 py-1">
                <Icon size={18} className="text-[#6ee7b7] mb-1.5" />
                <div className="text-lg font-bold text-white">{item.title}</div>
                <div className="text-xs text-white/70 mt-0.5">{item.desc}</div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }
  return (
    <section className="bg-slate-900 text-white rounded-2xl sm:rounded-3xl p-3 sm:p-7 shadow-md my-2 sm:my-6 border border-slate-800 relative overflow-hidden">
      
      {/* Background Accent Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* MOBILE LAYOUT (2-Column Grid + Full Width Banner) */}
      <div className="md:hidden space-y-2">
        <div className="grid grid-cols-2 gap-2">
          
          {/* Card 1 */}
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl sm:rounded-2xl p-2.5 flex flex-col items-center text-center space-y-1">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <PhoneCall size={16} />
            </div>
            <h4 className="text-base font-black text-white">25,000+</h4>
            <p className="text-[10px] text-slate-300 font-semibold leading-tight">Phones Purchased</p>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl sm:rounded-2xl p-2.5 flex flex-col items-center text-center space-y-1">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <Calendar size={16} />
            </div>
            <h4 className="text-base font-black text-white">Since 2014</h4>
            <p className="text-[10px] text-slate-300 font-semibold leading-tight">10+ Years Trust</p>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl sm:rounded-2xl p-2.5 flex flex-col items-center text-center space-y-1">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <Award size={16} />
            </div>
            <h4 className="text-xs font-bold text-emerald-400">They&apos;ve Survived</h4>
            <p className="text-[10px] text-slate-300 font-semibold leading-tight">Built on Reliability</p>
          </div>

          {/* Card 4 */}
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl sm:rounded-2xl p-2.5 flex flex-col items-center text-center space-y-1">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <ShieldCheck size={16} />
            </div>
            <h4 className="text-xs font-bold text-white">Licensed UAE</h4>
            <p className="text-[10px] text-slate-300 font-semibold leading-tight">Official Business</p>
          </div>

        </div>

        {/* Card 5: Full Width Mobile Feature Banner */}
        <div className="bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 rounded-xl sm:rounded-2xl p-2.5 flex items-center justify-center gap-2.5 text-center">
          <div className="w-7 h-7 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0 font-bold">
            <Truck size={14} />
          </div>
          <div className="text-left">
            <h4 className="text-xs font-extrabold text-white">Free Doorstep Pickup</h4>
            <p className="text-[10px] text-emerald-300 font-medium">Within 3 Hours Across Dubai & All Emirates</p>
          </div>
        </div>
      </div>

      {/* DESKTOP LAYOUT (5-Column Grid with Dividers) */}
      <div className="hidden md:grid md:grid-cols-5 gap-6 text-center divide-x divide-slate-800 items-center">
        
        <div className="flex flex-col items-center justify-center p-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-2">
            <PhoneCall size={20} />
          </div>
          <h4 className="text-2xl font-black text-white">25,000+</h4>
          <p className="text-xs text-slate-400 font-semibold mt-0.5">Phones Purchased</p>
        </div>

        <div className="flex flex-col items-center justify-center p-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-2">
            <Calendar size={20} />
          </div>
          <h4 className="text-2xl font-black text-white">Since 2014</h4>
          <p className="text-xs text-slate-400 font-semibold mt-0.5">10+ Years Trust</p>
        </div>

        <div className="flex flex-col items-center justify-center p-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-2">
            <Award size={20} />
          </div>
          <h4 className="text-lg font-bold text-emerald-400">They&apos;ve Survived</h4>
          <p className="text-xs text-slate-400 font-semibold mt-0.5">Built on Reliability</p>
        </div>

        <div className="flex flex-col items-center justify-center p-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-2">
            <ShieldCheck size={20} />
          </div>
          <h4 className="text-lg font-bold text-white">Licensed UAE</h4>
          <p className="text-xs text-slate-400 font-semibold mt-0.5">Official Business</p>
        </div>

        <div className="flex flex-col items-center justify-center p-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-2">
            <Truck size={20} />
          </div>
          <h4 className="text-lg font-bold text-white">Free Doorstep Pickup</h4>
          <p className="text-xs text-slate-400 font-semibold mt-0.5">Across Dubai & UAE</p>
        </div>

      </div>
    </section>
  );
}

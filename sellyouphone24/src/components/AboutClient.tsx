"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Play, Volume2, VolumeX } from "lucide-react";

export default function AboutClient() {
  const video1Ref = useRef<HTMLVideoElement>(null);
  const [isPlaying1, setIsPlaying1] = useState(false);
  const [isMuted1, setIsMuted1] = useState(true);

  const video2Ref = useRef<HTMLVideoElement>(null);
  const [isPlaying2, setIsPlaying2] = useState(false);
  const [isMuted2, setIsMuted2] = useState(true);

  const togglePlay1 = () => {
    if (!video1Ref.current) return;
    if (isPlaying1) {
      video1Ref.current.pause();
      setIsPlaying1(false);
    } else {
      video1Ref.current.play();
      setIsPlaying1(true);
    }
  };

  const toggleMute1 = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!video1Ref.current) return;
    video1Ref.current.muted = !isMuted1;
    setIsMuted1(!isMuted1);
  };

  const togglePlay2 = () => {
    if (!video2Ref.current) return;
    if (isPlaying2) {
      video2Ref.current.pause();
      setIsPlaying2(false);
    } else {
      video2Ref.current.play();
      setIsPlaying2(true);
    }
  };

  const toggleMute2 = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!video2Ref.current) return;
    video2Ref.current.muted = !isMuted2;
    setIsMuted2(!isMuted2);
  };

  return (
    <section className="w-full bg-[#052e22] text-white py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Heading + Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-7 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6ee7b7]">
              Sustainability &amp; Process · Real Video Proof
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
              Watch Our Sustainable Trade-In Process in Action
            </h2>
          </div>
          <p className="lg:col-span-5 text-xs sm:text-sm text-white/75 leading-relaxed">
            See firsthand how our doorstep pickup, transparent instant device diagnostics, and direct cash payouts work in real time across the UAE.
          </p>
        </div>

        {/* Side-by-side Videos (Wide + Vertical) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Wide Video */}
          <div className="lg:col-span-8 flex flex-col gap-3">
            <div className="relative w-full aspect-video lg:aspect-auto lg:h-[380px] rounded-2xl overflow-hidden bg-black/40 border border-white/10">
              <video
                ref={video1Ref}
                src="/videos/video1.mp4"
                playsInline
                preload="metadata"
                controls
                muted={isMuted1}
                onPlay={() => setIsPlaying1(true)}
                onPause={() => setIsPlaying1(false)}
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                onClick={toggleMute1}
                aria-label={isMuted1 ? "Unmute video" : "Mute video"}
                className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center border border-white/15 transition cursor-pointer"
              >
                {isMuted1 ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
              {!isPlaying1 && (
                <div
                  onClick={togglePlay1}
                  className="absolute inset-0 z-10 bg-black/25 hover:bg-black/15 flex items-center justify-center cursor-pointer transition"
                >
                  <div className="w-14 h-14 rounded-full bg-[#6ee7b7] text-[#052e22] flex items-center justify-center shadow-lg">
                    <Play size={22} className="ml-0.5" fill="currentColor" />
                  </div>
                </div>
              )}
            </div>
            <div>
              <div className="text-xs sm:text-sm font-semibold text-white">
                Complete Process Walkthrough
              </div>
              <div className="text-[11px] text-white/60">16:9 Widescreen</div>
            </div>
          </div>

          {/* Vertical Video */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="relative w-full h-[360px] lg:h-[380px] rounded-2xl overflow-hidden bg-black/40 border border-white/10 flex items-center justify-center">
              <video
                ref={video2Ref}
                src="/videos/video2.mp4"
                playsInline
                preload="metadata"
                controls
                muted={isMuted2}
                onPlay={() => setIsPlaying2(true)}
                onPause={() => setIsPlaying2(false)}
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                onClick={toggleMute2}
                aria-label={isMuted2 ? "Unmute video" : "Mute video"}
                className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center border border-white/15 transition cursor-pointer"
              >
                {isMuted2 ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
              {!isPlaying2 && (
                <div
                  onClick={togglePlay2}
                  className="absolute inset-0 z-10 bg-black/25 hover:bg-black/15 flex items-center justify-center cursor-pointer transition"
                >
                  <div className="w-14 h-14 rounded-full bg-[#6ee7b7] text-[#052e22] flex items-center justify-center shadow-lg">
                    <Play size={22} className="ml-0.5" fill="currentColor" />
                  </div>
                </div>
              )}
            </div>
            <div>
              <div className="text-xs sm:text-sm font-semibold text-white">
                Doorstep Handover &amp; Cash
              </div>
              <div className="text-[11px] text-white/60">Short Reel Guide</div>
            </div>
          </div>
        </div>

        {/* Bottom CTA Bar */}
        <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <h3 className="text-sm sm:text-base font-bold text-white">
              Ready to experience the easiest tech sale in the UAE?
            </h3>
            <p className="text-xs text-white/70 mt-0.5">
              Get an accurate quote in 30 seconds. No hidden fees, free doorstep collection.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Link
              href="/services"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#6ee7b7] hover:bg-emerald-300 text-[#052e22] text-xs font-bold transition whitespace-nowrap"
            >
              Calculate My Price
            </Link>
            <Link
              href="/sell-any-device"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-white/25 hover:bg-white/10 text-white text-xs font-semibold transition whitespace-nowrap"
            >
              Custom Request
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

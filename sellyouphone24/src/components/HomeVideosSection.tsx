"use client";

import React, { useRef, useState } from "react";
import { Play, Volume2, VolumeX } from "lucide-react";

export default function HomeVideosSection() {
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
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
      <h2 className="text-lg sm:text-xl font-bold text-slate-950 lg:whitespace-nowrap">
        Watch How the SellPhoneCash Process Works
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Wide Video Card (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-3 sm:p-4 flex flex-col gap-3 shadow-2xs">
          <div className="relative w-full aspect-video lg:aspect-auto lg:h-[400px] rounded-xl overflow-hidden bg-slate-950">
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
              className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-slate-900/75 hover:bg-slate-900 text-white flex items-center justify-center border border-white/15 transition cursor-pointer"
            >
              {isMuted1 ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>

            {!isPlaying1 && (
              <div
                onClick={togglePlay1}
                className="absolute inset-0 z-10 bg-black/25 hover:bg-black/15 flex items-center justify-center cursor-pointer transition"
              >
                <div className="w-14 h-14 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow-lg">
                  <Play size={22} className="ml-0.5" fill="currentColor" />
                </div>
              </div>
            )}
          </div>

          <h3 className="text-xs sm:text-sm font-semibold text-slate-950">
            Complete Process Walkthrough
          </h3>
        </div>

        {/* Tall Video Card (4 cols, same height on desktop, full unstretched portrait) */}
        <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-3 sm:p-4 flex flex-col gap-3 shadow-2xs">
          <div className="relative w-full h-[380px] sm:h-[420px] lg:h-[400px] rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center">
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
              className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-slate-900/75 hover:bg-slate-900 text-white flex items-center justify-center border border-white/15 transition cursor-pointer"
            >
              {isMuted2 ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>

            {!isPlaying2 && (
              <div
                onClick={togglePlay2}
                className="absolute inset-0 z-10 bg-black/25 hover:bg-black/15 flex items-center justify-center cursor-pointer transition"
              >
                <div className="w-14 h-14 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow-lg">
                  <Play size={22} className="ml-0.5" fill="currentColor" />
                </div>
              </div>
            )}
          </div>

          <h3 className="text-xs sm:text-sm font-semibold text-slate-950">
            Doorstep Handover &amp; Cash
          </h3>
        </div>
      </div>
    </section>
  );
}


"use client";

import React, { useState } from "react";
import { Smartphone, X } from "lucide-react";

interface BuyProductGalleryInputProps {
  frontImage: string | File;
  setFrontImage: (val: string | File) => void;
  sideImage: string | File;
  setSideImage: (val: string | File) => void;
  backImage: string | File;
  setBackImage: (val: string | File) => void;
  galleryImages: Array<string | File>;
  setGalleryImages: React.Dispatch<React.SetStateAction<Array<string | File>>>;
}

export function getAdminImagePreviewUrl(val: string | File): string {
  if (!val) return "/products/iphone-pro-max.jpg";
  if (typeof val === "string") return val;
  return URL.createObjectURL(val);
}

export default function BuyProductGalleryInput({
  frontImage,
  setFrontImage,
  sideImage,
  setSideImage,
  backImage,
  setBackImage,
  galleryImages,
  setGalleryImages,
}: BuyProductGalleryInputProps) {
  const [galleryUrlInput, setGalleryUrlInput] = useState("");

  const slots = [
    {
      label: "1. Front View *",
      emptyLabel: "No Front Image",
      fileLabel: "Upload Front File:",
      value: frontImage,
      onChange: setFrontImage,
    },
    {
      label: "2. Side Profile",
      emptyLabel: "No Side Image",
      fileLabel: "Upload Side File:",
      value: sideImage,
      onChange: setSideImage,
    },
    {
      label: "3. Back View",
      emptyLabel: "No Back Image",
      fileLabel: "Upload Back File:",
      value: backImage,
      onChange: setBackImage,
    },
  ];

  return (
    <div className="pt-2 border-t border-slate-100 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <label className="block text-xs font-extrabold text-slate-900">
            Product Photos (Primary Views &amp; Unlimited Gallery)
          </label>
          <p className="text-[11px] text-slate-500">
            Upload primary device angles plus as many extra gallery photos as needed.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {slots.map((slot) => (
          <div
            key={slot.label}
            className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2 text-center flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-extrabold text-[11px] text-slate-900">
                  {slot.label}
                </span>
                {slot.value && (
                  <span className="text-[9px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-full">
                    {slot.value instanceof File ? "New File" : "Allocated"}
                  </span>
                )}
              </div>

              {slot.value ? (
                <div className="relative w-full h-28 bg-white rounded-xl overflow-hidden border border-slate-200 shadow-2xs">
                  <img
                    src={getAdminImagePreviewUrl(slot.value)}
                    alt={slot.label}
                    className="w-full h-full object-contain p-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => slot.onChange("")}
                    className="absolute top-1.5 right-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full p-1 transition shadow cursor-pointer"
                    title="Clear Image"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <div className="w-full h-28 bg-white/60 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-slate-400 gap-1">
                  <Smartphone size={22} className="text-slate-300" />
                  <span className="text-[10px] font-semibold">
                    {slot.emptyLabel}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-200/60 space-y-1">
              <label className="text-[10px] text-slate-600 font-semibold block text-left">
                {slot.fileLabel}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files?.[0]) slot.onChange(e.target.files[0]);
                }}
                className="w-full bg-white border border-slate-200 rounded-lg p-1 text-[10px] text-slate-700 file:mr-2 file:py-0.5 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-bold file:bg-slate-900 file:text-white hover:file:bg-slate-800 cursor-pointer"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Additional Unlimited Gallery Photos */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="font-extrabold text-xs text-slate-900 block">
              Additional Gallery Photos ({galleryImages.length})
            </span>
            <span className="text-[10px] text-slate-500">
              Select multiple files or add image URLs (close-ups, dents, box, battery screen).
            </span>
          </div>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              const files = Array.from(e.target.files || []);
              if (files.length > 0) {
                setGalleryImages((prev) => [...prev, ...files]);
              }
              e.target.value = "";
            }}
            className="bg-white border border-slate-200 rounded-lg p-1 text-[10px] text-slate-700 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[10px] file:font-bold file:bg-slate-900 file:text-white hover:file:bg-slate-800 cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={galleryUrlInput}
            onChange={(e) => setGalleryUrlInput(e.target.value)}
            placeholder="Or paste an image URL and click Add..."
            className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900"
          />
          <button
            type="button"
            onClick={() => {
              const u = galleryUrlInput.trim();
              if (!u) return;
              setGalleryImages((prev) => [...prev, u]);
              setGalleryUrlInput("");
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
          >
            Add URL
          </button>
        </div>

        {galleryImages.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2 pt-1">
            {galleryImages.map((img, idx) => (
              <div
                key={idx}
                className="relative h-20 bg-white rounded-xl border border-slate-200 overflow-hidden p-1"
              >
                <img
                  src={getAdminImagePreviewUrl(img)}
                  alt={`Gallery ${idx + 1}`}
                  className="w-full h-full object-contain"
                />
                <button
                  type="button"
                  onClick={() =>
                    setGalleryImages((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="absolute top-1 right-1 bg-rose-600 hover:bg-rose-700 text-white rounded-full p-0.5 shadow cursor-pointer"
                  title="Remove image"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


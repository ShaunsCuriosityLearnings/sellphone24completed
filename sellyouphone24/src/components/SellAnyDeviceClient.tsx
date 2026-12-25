"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { api } from "@/lib/api";
import { toast } from "react-toastify";
import { useState } from "react";
import { Send } from "lucide-react";
import { pushDataLayer } from "@/lib/gtm";

const customDeviceSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(7, "Phone number is too short"),
  deviceBrand: z.string().min(1, "Brand is required"),
  deviceModel: z.string().min(1, "Model is required"),
  condition: z.enum(["flawless", "good", "average", "broken"], {
    message: "Please select a condition",
  }),
  description: z.string().optional(),
});

type CustomDeviceInputs = z.infer<typeof customDeviceSchema>;

export default function SellAnyDeviceClient() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomDeviceInputs>({
    resolver: zodResolver(customDeviceSchema),
  });

  const onSubmit = async (data: CustomDeviceInputs) => {
    setIsSubmitting(true);
    try {
      await api.submitCustomDeviceRequest(data);
      pushDataLayer({
        event: "custom_quote_requested",
        device_brand: data.deviceBrand,
        device_model: data.deviceModel,
        device_condition: data.condition,
        user_data: {
          phone_number: data.phone,
          email: data.email,
        },
      });
      toast.success("Request submitted successfully! We will contact you soon.");
      reset();
    } catch (error) {
      toast.error("Failed to submit request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 md:p-10">
      <h2 className="sr-only">Custom Device Quote Form</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Full Name</label>
            <input
              {...register("name")}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              placeholder="John Doe"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Email Address</label>
            <input
              {...register("email")}
              type="email"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              placeholder="john@example.com"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Phone Number</label>
            <input
              {...register("phone")}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              placeholder="0555549817"
            />
            {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Device Brand</label>
            <input
              {...register("deviceBrand")}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              placeholder="e.g. Sony, Huawei, Lenovo"
            />
            {errors.deviceBrand && <p className="text-red-500 text-xs mt-1">{errors.deviceBrand.message}</p>}
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-slate-700">Device Model &amp; Specs</label>
            <input
              {...register("deviceModel")}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              placeholder="e.g. PlayStation 5, Lenovo ThinkPad X1 Carbon (16GB RAM, 512GB SSD)"
            />
            {errors.deviceModel && <p className="text-red-500 text-xs mt-1">{errors.deviceModel.message}</p>}
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-slate-700">Device Condition</label>
            <select
              {...register("condition")}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all bg-white"
            >
              <option value="">Select Condition...</option>
              <option value="flawless">Flawless (Like new, no scratches)</option>
              <option value="good">Good (Light scratches, fully working)</option>
              <option value="average">Average (Visible wear, fully working)</option>
              <option value="broken">Broken (Cracked screen/back, functional issues)</option>
            </select>
            {errors.condition && <p className="text-red-500 text-xs mt-1">{errors.condition.message}</p>}
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-slate-700">Additional Details (Optional)</label>
            <textarea
              {...register("description")}
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all resize-none"
              placeholder="Any accessories included? Any specific issues we should know about?"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-slate-900 hover:bg-emerald-500 hover:text-slate-950 text-white font-bold py-4 rounded-xl transition duration-300 flex items-center justify-center gap-2 mt-6 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Submitting..." : "Get Custom Quote"}
          {!isSubmitting && <Send size={18} />}
        </button>
      </form>
    </div>
  );
}


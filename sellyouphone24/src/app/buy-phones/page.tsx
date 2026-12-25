import React from "react";
import { api } from "@/lib/api";
import { BuyProductType } from "@/types";
import BuyPhonesClient from "@/components/buy-phones/BuyPhonesClient";

export const dynamic = "force-dynamic";

export default async function BuyPhonesPage() {
  let initialProducts: BuyProductType[] = [];
  let initialBrands: string[] = [];

  try {
    const [prodData, brandData] = await Promise.all([
      api.getBuyProducts().catch(() => []),
      api.getBuyBrands().catch(() => []),
    ]);

    if (Array.isArray(prodData)) {
      initialProducts = prodData;
    }
    if (Array.isArray(brandData) && brandData.length > 0) {
      initialBrands = brandData
        .map((b: any) => String(b.name || "").trim())
        .filter(Boolean);
    }
  } catch {
    initialProducts = [];
    initialBrands = [];
  }

  return (
    <BuyPhonesClient
      initialProducts={initialProducts}
      initialBrands={initialBrands}
    />
  );
}
